package de.wgeasy.api;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.session.SessionInformation;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final ResidentRepository residents;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final PasswordResetService passwordResetService;
    private final TaskRepository tasks;
    private final GroceryRepository groceries;
    private final ExpenseRepository expenses;
    private final LoginAttemptService loginAttempts;
    private final SessionRegistry sessionRegistry;

    public AuthController(ResidentRepository residents, PasswordEncoder passwordEncoder,
                          AuthenticationManager authenticationManager, PasswordResetService passwordResetService,
                          TaskRepository tasks,
                          GroceryRepository groceries, ExpenseRepository expenses,
                          LoginAttemptService loginAttempts, SessionRegistry sessionRegistry) {
        this.residents = residents;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.passwordResetService = passwordResetService;
        this.tasks = tasks;
        this.groceries = groceries;
        this.expenses = expenses;
        this.loginAttempts = loginAttempts;
        this.sessionRegistry = sessionRegistry;
    }

    @GetMapping("/csrf")
    public CsrfTokenView csrf(CsrfToken token) {
        // Return the token Spring stores in the XSRF-TOKEN cookie so the
        // frontend can send it explicitly in the matching request header.
        return new CsrfTokenView(token.getHeaderName(), token.getToken());
    }

    @PostMapping("/password-reset/request")
    public ResetRequestView requestPasswordReset(@Valid @RequestBody ResetRequest request) {
        if (!passwordResetService.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Der Passwort-Reset ist noch nicht für den E-Mail-Versand eingerichtet.");
        }
        passwordResetService.requestReset(request.email());
        return new ResetRequestView("Falls ein Konto zu dieser E-Mail existiert, erhältst du einen Reset-Link.");
    }

    @PostMapping("/password-reset/confirm")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void confirmPasswordReset(@Valid @RequestBody ResetConfirmation request) {
        passwordResetService.resetPassword(request.token(), request.newPassword());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ResidentView register(@Valid @RequestBody Registration request, HttpServletRequest servletRequest) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (residents.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Diese E-Mail ist bereits registriert.");
        }
        Resident resident;
        try {
            resident = residents.saveAndFlush(new Resident(email, request.name().trim(),
                    passwordEncoder.encode(request.password())));
        } catch (DataIntegrityViolationException duplicateEmail) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Diese E-Mail ist bereits registriert.");
        }
        signIn(email, request.password(), servletRequest);
        return view(resident);
    }

    @PostMapping("/login")
    public ResidentView login(@Valid @RequestBody Login request, HttpServletRequest servletRequest) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String clientAddress = servletRequest.getRemoteAddr();
        loginAttempts.checkAllowed(email, clientAddress);
        try {
            signIn(email, request.password(), servletRequest);
            loginAttempts.recordSuccess(email, clientAddress);
        } catch (AuthenticationException failure) {
            loginAttempts.recordFailure(email, clientAddress);
            throw failure;
        }
        return residents.findByEmail(email).map(this::view).orElseThrow();
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            sessionRegistry.removeSessionInformation(session.getId());
            session.invalidate();
        }
    }

    @GetMapping("/me")
    public ResidentView me(Authentication auth) {
        return residents.findByEmail(auth.getName()).map(this::view).orElseThrow();
    }

    @Transactional
    @PatchMapping("/profile")
    public ResidentView updateProfile(Authentication auth, @Valid @RequestBody ProfileUpdate request) {
        Resident resident = residents.findByEmail(auth.getName()).orElseThrow();
        House house = resident.getHouse();
        String oldName = resident.getName();
        String newName = request.name().trim();
        if (house != null) {
            tasks.renameAssignee(house.getId(), oldName, newName);
            groceries.renameMember(house.getId(), oldName, newName);
            groceries.renamePurchaser(house.getId(), oldName, newName);
            expenses.renamePayer(house.getId(), oldName, newName);
        }
        resident.setName(newName);
        return view(residents.save(resident));
    }

    @PatchMapping("/password")
    public void changePassword(Authentication auth, @Valid @RequestBody PasswordUpdate request,
                               HttpServletRequest servletRequest) {
        Resident resident = residents.findByEmail(auth.getName()).orElseThrow();
        if (!passwordEncoder.matches(request.currentPassword(), resident.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Das aktuelle Passwort stimmt nicht.");
        }
        resident.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        residents.save(resident);
        HttpSession currentSession = servletRequest.getSession(false);
        String currentSessionId = currentSession == null ? null : currentSession.getId();
        revokeOtherSessions(resident.getEmail(), currentSessionId);
    }

    private void revokeOtherSessions(String email, String currentSessionId) {
        for (SessionInformation session : sessionRegistry.getAllSessions(email, false)) {
            if (!session.getSessionId().equals(currentSessionId)) session.expireNow();
        }
    }

    private void signIn(String email, String password, HttpServletRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password));
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        HttpSession oldSession = request.getSession(false);
        String oldSessionId = oldSession == null ? null : oldSession.getId();
        request.getSession(true);
        request.changeSessionId();
        HttpSession activeSession = request.getSession(false);
        if (oldSessionId != null) sessionRegistry.removeSessionInformation(oldSessionId);
        activeSession.setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
        sessionRegistry.removeSessionInformation(activeSession.getId());
        sessionRegistry.registerNewSession(activeSession.getId(), authentication.getName());
    }

    private ResidentView view(Resident resident) {
        House house = resident.getHouse();
        return new ResidentView(resident.getId(), resident.getName(), resident.getEmail(),
                house == null ? null : house.getId(), house == null ? null : house.getName(),
                resident.isAdmin(), house == null || !resident.isAdmin() ? null : house.getInviteCode(),
                house == null || !resident.isAdmin() ? null : house.getInviteCodeExpiresAt());
    }

    public record Registration(@NotBlank @Size(max = 100) String name,
                               @Email @NotBlank @Size(max = 80) String email,
                               @NotBlank @Size(min = 8, max = 72) String password) {}
    public record Login(@Email @NotBlank String email, @NotBlank String password) {}
    public record ProfileUpdate(@NotBlank @Size(max = 100) String name) {}
    public record PasswordUpdate(@NotBlank String currentPassword,
                                 @NotBlank @Size(min = 8, max = 72) String newPassword) {}
    public record ResetRequest(@Email @NotBlank @Size(max = 80) String email) {}
    public record ResetConfirmation(@NotBlank @Size(min = 32, max = 128) String token,
                                    @NotBlank @Size(min = 8, max = 72) String newPassword) {}
    public record ResetRequestView(String message) {}
    public record CsrfTokenView(String headerName, String token) {}
    public record ResidentView(Long id, String name, String email, Long houseId, String houseName,
                               boolean admin, String inviteCode, Instant inviteCodeExpiresAt) {}
}
