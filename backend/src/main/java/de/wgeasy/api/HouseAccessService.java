package de.wgeasy.api;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class HouseAccessService {
    private final ResidentRepository residents;

    public HouseAccessService(ResidentRepository residents) { this.residents = residents; }

    public Resident getResident(Authentication authentication) {
        return residents.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    public House getHouse(Authentication authentication) {
        House house = getResident(authentication).getHouse();
        if (house == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Bitte gründe eine WG oder tritt einer bei.");
        }
        return house;
    }

    public void requireAdmin(Resident resident) {
        if (!resident.isAdmin()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Nur Admins können diese Änderung vornehmen.");
        }
    }
}
