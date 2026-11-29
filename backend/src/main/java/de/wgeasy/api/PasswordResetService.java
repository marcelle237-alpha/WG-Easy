package de.wgeasy.api;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.session.SessionInformation;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class PasswordResetService {
    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final Duration TOKEN_LIFETIME = Duration.ofMinutes(30);

    private final ResidentRepository residents;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder passwordEncoder;
    private final SessionRegistry sessionRegistry;
    private final ObjectProvider<JavaMailSender> mailSenders;
    private final SecureRandom secureRandom = new SecureRandom();
    private final String smtpHost;
    private final String senderAddress;
    private final String publicUrl;

    public PasswordResetService(
            ResidentRepository residents,
            PasswordResetTokenRepository tokens,
            PasswordEncoder passwordEncoder,
            SessionRegistry sessionRegistry,
            ObjectProvider<JavaMailSender> mailSenders,
            @Value("${spring.mail.host:}") String smtpHost,
            @Value("${SMTP_FROM:}") String senderAddress,
            @Value("${app.public-url:http://localhost:8081}") String publicUrl
    ) {
        this.residents = residents;
        this.tokens = tokens;
        this.passwordEncoder = passwordEncoder;
        this.sessionRegistry = sessionRegistry;
        this.mailSenders = mailSenders;
        this.smtpHost = smtpHost;
        this.senderAddress = senderAddress;
        this.publicUrl = publicUrl;
    }

    public boolean isConfigured() {
        return !smtpHost.isBlank() && !senderAddress.isBlank() && mailSenders.getIfAvailable() != null;
    }

    @Transactional
    public void requestReset(String email) {
        residents.findByEmail(email.trim().toLowerCase(Locale.ROOT)).ifPresent(resident -> {
            Instant now = Instant.now();
            if (tokens.existsByResidentAndCreatedAtAfter(resident, now.minus(Duration.ofMinutes(1)))) return;

            String rawToken = newToken();
            tokens.deleteByResident(resident);
            tokens.save(new PasswordResetToken(resident, hash(rawToken), now.plus(TOKEN_LIFETIME)));

            String resetLink = UriComponentsBuilder.fromUriString(publicUrl)
                    .queryParam("resetToken", rawToken)
                    .build()
                    .encode()
                    .toUriString();

            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(senderAddress);
            message.setTo(resident.getEmail());
            message.setSubject("WG Easy – Passwort zurücksetzen");
            message.setText("Hallo " + resident.getName() + ",\n\n"
                    + "über diesen Link kannst du innerhalb der nächsten 30 Minuten ein neues Passwort festlegen:\n\n"
                    + resetLink + "\n\n"
                    + "Falls du diese Anfrage nicht gestellt hast, kannst du diese E-Mail ignorieren.");

            try {
                mailSenders.getObject().send(message);
            } catch (MailException error) {
                tokens.deleteByResident(resident);
                log.warn("Password reset email delivery failed. Check SMTP settings.");
            }
        });
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        PasswordResetToken token = tokens.findByTokenHash(hash(rawToken))
                .filter(saved -> saved.getUsedAt() == null && saved.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Der Link ist ungültig oder abgelaufen. Bitte fordere einen neuen an."));

        Resident resident = token.getResident();
        resident.setPasswordHash(passwordEncoder.encode(newPassword));
        residents.save(resident);
        token.markUsed();
        tokens.deleteByResident(resident);
        revokeAllSessions(resident.getEmail());
    }

    private void revokeAllSessions(String email) {
        for (SessionInformation session : sessionRegistry.getAllSessions(email, false)) {
            session.expireNow();
        }
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException("SHA-256 is not available", error);
        }
    }
}
