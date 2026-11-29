package de.wgeasy.api;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;
import java.util.Optional;
public interface ResidentRepository extends JpaRepository<Resident, Long> {
    @EntityGraph(attributePaths = "house")
    Optional<Resident> findByEmail(String email);
    List<Resident> findAllByHouse_IdOrderByIdAsc(Long houseId);
    boolean existsByHouse_Id(Long houseId);
    long countByHouse_Id(Long houseId);
}
