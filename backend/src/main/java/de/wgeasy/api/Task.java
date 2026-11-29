package de.wgeasy.api;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tasks")
public class Task {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String title;
    @Column(nullable = false, length = 100)
    private String assignee;
    @Column(nullable = false, length = 40)
    private String room;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private TaskRecurrence recurrence;
    @Column(nullable = false)
    private LocalDate dueDate;
    @Column(nullable = false)
    private boolean completed = false;
    private LocalDateTime completedAt;
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "house_id")
    private House house;

    protected Task() {}
    public Task(String title, String assignee, String room, TaskRecurrence recurrence, LocalDate dueDate, House house) {
        this.title = title;
        this.assignee = assignee;
        this.room = room;
        this.recurrence = recurrence;
        this.dueDate = dueDate;
        this.house = house;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getAssignee() { return assignee; }
    public String getRoom() { return room; }
    public TaskRecurrence getRecurrence() { return recurrence; }
    public LocalDate getDueDate() { return dueDate; }
    public boolean isCompleted() { return completed; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    @JsonIgnore public House getHouse() { return house; }

    public void setCompleted(boolean completed) {
        this.completed = completed;
        this.completedAt = completed ? LocalDateTime.now() : null;
    }
}
