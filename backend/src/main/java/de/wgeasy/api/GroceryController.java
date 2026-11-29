package de.wgeasy.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
@RequestMapping("/api/groceries")
public class GroceryController {
    private final GroceryRepository items;
    private final HouseAccessService houseAccess;

    public GroceryController(GroceryRepository items, HouseAccessService houseAccess) {
        this.items = items;
        this.houseAccess = houseAccess;
    }

    @GetMapping
    public List<GroceryItem> list(Authentication auth) {
        House house = houseAccess.getHouse(auth);
        return items.findAllByHouse_IdOrderByPurchasedAscCategoryAscCreatedAtDesc(house.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GroceryItem add(@Valid @RequestBody GroceryRequest request, Authentication auth) {
        Resident resident = houseAccess.getResident(auth);
        House house = houseAccess.getHouse(auth);
        return items.save(new GroceryItem(request.name().trim(), request.quantity().trim(),
                resident.getName(), request.category(), house));
    }

    @PatchMapping("/{id}/purchased")
    public GroceryItem updatePurchased(@PathVariable Long id, @RequestBody PurchasedRequest request,
                                       Authentication auth) {
        Resident resident = houseAccess.getResident(auth);
        House house = houseAccess.getHouse(auth);
        GroceryItem item = items.findByIdAndHouse_Id(id, house.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        item.setPurchased(request.purchased(), resident.getName());
        return items.save(item);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        items.deleteByIdAndHouse_Id(id, houseAccess.getHouse(auth).getId());
    }

    @DeleteMapping("/purchased")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearPurchased(Authentication auth) {
        items.deleteAllByHouse_IdAndPurchasedTrue(houseAccess.getHouse(auth).getId());
    }

    public record GroceryRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 80) String quantity,
            @NotBlank @Size(max = 40) String category) {}

    public record PurchasedRequest(boolean purchased) {}
}
