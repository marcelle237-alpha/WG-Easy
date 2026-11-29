package de.wgeasy.api;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findAllByHouse_IdOrderByExpenseDateDesc(Long houseId);

    @Transactional
    void deleteByIdAndHouse_Id(Long id, Long houseId);

    @Transactional
    void deleteAllByHouse_Id(Long houseId);

    @Modifying
    @Query("update Expense e set e.paidBy = :newName where e.paidBy = :oldName and e.house.id = :houseId")
    int renamePayer(@Param("houseId") Long houseId, @Param("oldName") String oldName,
                    @Param("newName") String newName);
}
