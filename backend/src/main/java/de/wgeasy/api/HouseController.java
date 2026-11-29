package de.wgeasy.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/houses")
public class HouseController {
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final HouseRepository houses;
    private final ResidentRepository residents;
    private final HouseAccessService access;
    private final TaskRepository tasks;
    private final GroceryRepository groceries;
    private final ExpenseRepository expenses;
    private final InviteAttemptService inviteAttempts;

    public HouseController(HouseRepository houses, ResidentRepository residents, HouseAccessService access,
                           TaskRepository tasks, GroceryRepository groceries, ExpenseRepository expenses,
                           InviteAttemptService inviteAttempts) {
        this.houses = houses;
        this.residents = residents;
        this.access = access;
        this.tasks = tasks;
        this.groceries = groceries;
        this.expenses = expenses;
        this.inviteAttempts = inviteAttempts;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public HouseView create(@Valid @RequestBody CreateHouseRequest request, Authentication auth) {
        Resident resident = access.getResident(auth);
        requireNotInHouse(resident);
        House house = houses.save(new House(request.name().trim(), newInviteCode()));
        resident.setHouse(house);
        resident.setRole("ADMIN");
        residents.save(resident);
        return view(house, resident);
    }

    @PostMapping("/join")
    @Transactional
    public HouseView join(@Valid @RequestBody JoinHouseRequest request, Authentication auth,
                          HttpServletRequest servletRequest) {
        Resident resident = access.getResident(auth);
        requireNotInHouse(resident);
        String clientAddress = servletRequest.getRemoteAddr();
        inviteAttempts.checkAllowed(resident.getId(), clientAddress);

        House house = houses.findByInviteCodeIgnoreCase(request.inviteCode().trim()).orElse(null);
        if (house == null || !house.getInviteCodeExpiresAt().isAfter(Instant.now())) {
            inviteAttempts.recordFailure(resident.getId(), clientAddress);
            throw invalidInviteCode();
        }
        resident.setHouse(house);
        resident.setRole("MEMBER");
        residents.save(resident);
        inviteAttempts.recordSuccess(resident.getId());
        return view(house, resident);
    }

    @GetMapping("/current")
    public HouseView current(Authentication auth) {
        Resident resident = access.getResident(auth);
        House house = resident.getHouse();
        if (house == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Du bist noch keiner WG beigetreten.");
        return view(house, resident);
    }

    @GetMapping("/members")
    public List<AuthController.ResidentView> members(Authentication auth) {
        House house = access.getHouse(auth);
        return residents.findAllByHouse_IdOrderByIdAsc(house.getId()).stream()
                .map(member -> new AuthController.ResidentView(member.getId(), member.getName(), member.getEmail(),
                        house.getId(), house.getName(), member.isAdmin(), null, null))
                .toList();
    }

    @PatchMapping("/current")
    public HouseView rename(@Valid @RequestBody CreateHouseRequest request, Authentication auth) {
        Resident resident = access.getResident(auth);
        access.requireAdmin(resident);
        House house = access.getHouse(auth);
        house.setName(request.name().trim());
        return view(houses.save(house), resident);
    }

    @PostMapping("/current/invite/rotate")
    public HouseView rotateInviteCode(Authentication auth) {
        Resident resident = access.getResident(auth);
        access.requireAdmin(resident);
        House house = access.getHouse(auth);
        house.renewInviteCode(newInviteCode());
        return view(houses.save(house), resident);
    }

    @PostMapping("/current/leave")
    @Transactional
    public void leave(Authentication auth) {
        Resident resident = access.getResident(auth);
        House house = access.getHouse(auth);
        List<Resident> members = residents.findAllByHouse_IdOrderByIdAsc(house.getId());
        boolean lastMember = members.size() == 1;
        if (resident.isAdmin() && !lastMember) {
            members.stream().filter(member -> !member.getId().equals(resident.getId())).findFirst()
                    .ifPresent(successor -> { successor.setRole("ADMIN"); residents.save(successor); });
        }
        if (lastMember) {
            tasks.deleteAllByHouse_Id(house.getId());
            groceries.deleteAllByHouse_Id(house.getId());
            expenses.deleteAllByHouse_Id(house.getId());
        }
        resident.setHouse(null);
        resident.setRole("MEMBER");
        residents.save(resident);
        if (lastMember) houses.delete(house);
    }

    private void requireNotInHouse(Resident resident) {
        if (resident.getHouse() != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Du bist bereits Mitglied einer WG.");
        }
    }

    private ResponseStatusException invalidInviteCode() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Code d’invitation invalide ou expiré.");
    }

    private HouseView view(House house, Resident resident) {
        return new HouseView(house.getId(), house.getName(),
                resident.isAdmin() ? house.getInviteCode() : null,
                resident.isAdmin() ? house.getInviteCodeExpiresAt() : null,
                resident.isAdmin(),
                residents.countByHouse_Id(house.getId()));
    }

    private String newInviteCode() {
        StringBuilder code = new StringBuilder(8);
        do {
            code.setLength(0);
            for (int i = 0; i < 8; i++) code.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        } while (houses.findByInviteCodeIgnoreCase(code.toString()).isPresent());
        return code.toString();
    }

    public record CreateHouseRequest(@NotBlank @Size(max = 100) String name) {}
    public record JoinHouseRequest(@NotBlank @Size(min = 8, max = 8) String inviteCode) {}
    public record HouseView(Long id, String name, String inviteCode, Instant inviteCodeExpiresAt,
                            boolean admin, long memberCount) {}
}
