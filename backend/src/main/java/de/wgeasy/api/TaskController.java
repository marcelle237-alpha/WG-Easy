package de.wgeasy.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskRepository tasks;
    private final ResidentRepository residents;
    private final HouseAccessService houseAccess;

    public TaskController(TaskRepository tasks, ResidentRepository residents, HouseAccessService houseAccess) {
        this.tasks = tasks;
        this.residents = residents;
        this.houseAccess = houseAccess;
    }

    @GetMapping
    public List<Task> list(Authentication auth) {
        House house = houseAccess.getHouse(auth);
        return tasks.findAllByHouse_IdOrderByCompletedAscDueDateAsc(house.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(@Valid @RequestBody TaskRequest request, Authentication auth) {
        House house = houseAccess.getHouse(auth);
        requireMember(house, request.assignee());
        return tasks.save(new Task(request.title().trim(), request.assignee().trim(), request.room(),
                request.recurrence(), request.dueDate(), house));
    }

    @PatchMapping("/{id}/complete")
    @Transactional
    public Task complete(@PathVariable Long id, @RequestBody CompletionRequest request, Authentication auth) {
        House house = houseAccess.getHouse(auth);
        Task task = tasks.findByIdAndHouse_Id(id, house.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        boolean wasOpen = !task.isCompleted();
        task.setCompleted(request.completed());
        Task saved = tasks.save(task);

        if (request.completed() && wasOpen && task.getRecurrence() != TaskRecurrence.NONE) {
            createNextOccurrence(task, house);
        }
        return saved;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        House house = houseAccess.getHouse(auth);
        tasks.deleteByIdAndHouse_Id(id, house.getId());
    }

    private void createNextOccurrence(Task completedTask, House house) {
        List<Resident> members = residents.findAllByHouse_IdOrderByIdAsc(house.getId());
        String nextAssignee = completedTask.getAssignee();
        if (!members.isEmpty()) {
            int current = -1;
            for (int i = 0; i < members.size(); i++) {
                if (members.get(i).getName().equals(completedTask.getAssignee())) current = i;
            }
            nextAssignee = members.get((current + 1) % members.size()).getName();
        }
        LocalDate nextBaseDate = completedTask.getDueDate().isBefore(LocalDate.now())
                ? LocalDate.now() : completedTask.getDueDate();
        LocalDate nextDate = switch (completedTask.getRecurrence()) {
            case WEEKLY -> nextBaseDate.plusWeeks(1);
            case BIWEEKLY -> nextBaseDate.plusWeeks(2);
            case MONTHLY -> nextBaseDate.plusMonths(1);
            case NONE -> nextBaseDate;
        };
        tasks.save(new Task(completedTask.getTitle(), nextAssignee, completedTask.getRoom(),
                completedTask.getRecurrence(), nextDate, house));
    }

    private void requireMember(House house, String name) {
        boolean belongsToHouse = residents.findAllByHouse_IdOrderByIdAsc(house.getId()).stream()
                .anyMatch(member -> member.getName().equals(name));
        if (!belongsToHouse) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "WG-Mitglied nicht gefunden.");
    }

    public record TaskRequest(
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 100) String assignee,
            @NotBlank @Size(max = 40) String room,
            @NotNull TaskRecurrence recurrence,
            @NotNull LocalDate dueDate) {}

    public record CompletionRequest(boolean completed) {}
}
