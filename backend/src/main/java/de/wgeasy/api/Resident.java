package de.wgeasy.api;

import jakarta.persistence.*;

@Entity
@Table(name = "residents")
public class Resident {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 80)
    private String email;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(nullable = false, length = 100)
    private String passwordHash;
    @Column(nullable = false, length = 20)
    private String role = "MEMBER";
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "house_id")
    private House house;

    protected Resident() {}
    public Resident(String email, String name, String passwordHash) {
        this.email = email;
        this.name = name;
        this.passwordHash = passwordHash;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getName() { return name; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
    public House getHouse() { return house; }
    public boolean isAdmin() { return "ADMIN".equals(role); }
    public void setName(String name) { this.name = name; }
    public void setRole(String role) { this.role = role; }
    public void setHouse(House house) { this.house = house; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
}
