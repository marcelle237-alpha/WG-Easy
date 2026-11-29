package de.wgeasy.api;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
public interface GroceryRepository extends JpaRepository<GroceryItem,Long>{
 List<GroceryItem> findAllByHouse_IdOrderByPurchasedAscCategoryAscCreatedAtDesc(Long houseId);
 java.util.Optional<GroceryItem> findByIdAndHouse_Id(Long id, Long houseId);
 @Transactional
 void deleteByIdAndHouse_Id(Long id, Long houseId);
 @Transactional
 void deleteAllByHouse_Id(Long houseId);
 @Transactional
 void deleteAllByHouse_IdAndPurchasedTrue(Long houseId);
 @Modifying @Query("update GroceryItem g set g.addedBy = :newName where g.addedBy = :oldName and g.house.id = :houseId")
 int renameMember(@Param("houseId") Long houseId,@Param("oldName") String oldName,@Param("newName") String newName);
 @Modifying @Query("update GroceryItem g set g.purchasedBy = :newName where g.purchasedBy = :oldName and g.house.id = :houseId")
 int renamePurchaser(@Param("houseId") Long houseId,@Param("oldName") String oldName,@Param("newName") String newName);
}
