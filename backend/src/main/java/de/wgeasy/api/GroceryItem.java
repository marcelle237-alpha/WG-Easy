package de.wgeasy.api;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;

@Entity
@Table(name = "grocery_items")
public class GroceryItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, length = 80)
    private String quantity;
    @Column(nullable = false, length = 100)
    private String addedBy;
    @Column(nullable = false, length = 40)
    private String category;
    @Column(nullable = false)
    private boolean purchased = false;
    @Column(length = 100)
    private String purchasedBy;
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "house_id")
    private House house;

    protected GroceryItem() {}
    public GroceryItem(String name, String quantity, String addedBy, String category, House house) {
        this.name = name;
        this.quantity = quantity;
        this.addedBy = addedBy;
        this.category = category;
        this.house = house;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getQuantity() { return quantity; }
    public String getAddedBy() { return addedBy; }
    public String getCategory() { return category; }
    public boolean isPurchased() { return purchased; }
    public String getPurchasedBy() { return purchasedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    @JsonIgnore public House getHouse() { return house; }
    public void setPurchased(boolean value, String residentName) {
        purchased = value;
        purchasedBy = value ? residentName : null;
    }
}
