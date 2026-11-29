package de.wgeasy.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {
    private final ExpenseRepository expenses;
    private final ResidentRepository residents;
    private final HouseAccessService houseAccess;

    public ExpenseController(ExpenseRepository expenses, ResidentRepository residents, HouseAccessService houseAccess) {
        this.expenses = expenses;
        this.residents = residents;
        this.houseAccess = houseAccess;
    }

    @GetMapping
    public List<Expense> list(Authentication auth) {
        House house = houseAccess.getHouse(auth);
        return expenses.findAllByHouse_IdOrderByExpenseDateDesc(house.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Expense add(@Valid @RequestBody ExpenseRequest request, Authentication auth) {
        House house = houseAccess.getHouse(auth);
        boolean memberExists = residents.findAllByHouse_IdOrderByIdAsc(house.getId()).stream()
                .anyMatch(member -> member.getName().equals(request.paidBy()));
        if (!memberExists) throw new org.springframework.web.server.ResponseStatusException(
                HttpStatus.BAD_REQUEST, "WG-Mitglied nicht gefunden.");
        Expense expense = new Expense(
                request.title().trim(), request.amount(), request.paidBy().trim(), request.expenseDate(), house);
        return expenses.save(expense);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        expenses.deleteByIdAndHouse_Id(id, houseAccess.getHouse(auth).getId());
    }

    public record ExpenseRequest(
            @NotBlank @Size(max = 120) String title,
            @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal amount,
            @NotBlank @Size(max = 100) String paidBy,
            @NotNull LocalDate expenseDate) {}
}
