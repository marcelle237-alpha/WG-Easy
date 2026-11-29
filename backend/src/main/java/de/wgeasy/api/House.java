package de.wgeasy.api;

import jakarta.persistence.*;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(name = "wg_houses")
public class House {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(nullable = false, unique = true, length = 8)
    private String inviteCode;
    @Column(nullable = false)
    private Instant inviteCodeExpiresAt;
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected House() {}
    public House(String name, String inviteCode) {
        this.name = name;
        renewInviteCode(inviteCode);
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getInviteCode() { return inviteCode; }
    public Instant getInviteCodeExpiresAt() { return inviteCodeExpiresAt; }
    public void setName(String name) { this.name = name; }
    public void renewInviteCode(String inviteCode) {
        this.inviteCode = inviteCode;
        this.inviteCodeExpiresAt = Instant.now().plus(Duration.ofDays(7));
    }
}
