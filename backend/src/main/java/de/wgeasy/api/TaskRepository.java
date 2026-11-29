package de.wgeasy.api;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findAllByHouse_IdOrderByCompletedAscDueDateAsc(Long houseId);
    java.util.Optional<Task> findByIdAndHouse_Id(Long id, Long houseId);
    @Transactional
    void deleteByIdAndHouse_Id(Long id, Long houseId);
    @Transactional
    void deleteAllByHouse_Id(Long houseId);
    @Modifying @Query("update Task t set t.assignee = :newName where t.assignee = :oldName and t.house.id = :houseId")
    int renameAssignee(@Param("houseId") Long houseId, @Param("oldName") String oldName, @Param("newName") String newName);
}
