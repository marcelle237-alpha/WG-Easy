package de.wgeasy.api;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface HouseRepository extends JpaRepository<House, Long> {
    Optional<House> findByInviteCodeIgnoreCase(String inviteCode);
}
