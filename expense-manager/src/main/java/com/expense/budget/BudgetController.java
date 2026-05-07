package com.expense.budget;

import com.expense.user.User;
import com.expense.user.UserRepository;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/budgets")
@PreAuthorize("isAuthenticated()")
public class BudgetController {
    private final BudgetService budgetService;
    private final UserRepository userRepository;

    public BudgetController(BudgetService budgetService, UserRepository userRepository) {
        this.budgetService = budgetService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(@RequestBody BudgetRequest request) {
        User user = getCurrentUser();
        Budget budget = budgetService.createOrUpdateBudget(
                user,
                request.getCategory(),
                request.getLimitAmount(),
                request.getMonthYear()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(new BudgetResponse(budget));
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getBudgets(
            @RequestParam(required = false) String monthYear) {
        User user = getCurrentUser();
        List<Budget> budgets = monthYear != null
                ? budgetService.getBudgetsByMonthYear(user, monthYear)
                : budgetService.getAllBudgets(user);
        return ResponseEntity.ok(budgets.stream()
                .map(BudgetResponse::new)
                .collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BudgetResponse> getBudget(@PathVariable Long id) {
        User user = getCurrentUser();
        Budget budget = budgetService.getBudget(id, user);
        return ResponseEntity.ok(new BudgetResponse(budget));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetResponse> updateBudget(
            @PathVariable Long id,
            @RequestBody BudgetRequest request) {
        User user = getCurrentUser();
        Budget budget = budgetService.getBudget(id, user);
        budget.setLimitAmount(request.getLimitAmount());
        Budget updated = budgetService.createOrUpdateBudget(
                user,
                budget.getCategory(),
                request.getLimitAmount(),
                budget.getMonthYear()
        );
        return ResponseEntity.ok(new BudgetResponse(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id) {
        User user = getCurrentUser();
        budgetService.deleteBudget(id, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/status/all")
    public ResponseEntity<List<BudgetService.BudgetStatus>> getBudgetStatuses(
            @RequestParam String monthYear) {
        User user = getCurrentUser();
        List<Budget> budgets = budgetService.getBudgetsByMonthYear(user, monthYear);
        List<BudgetService.BudgetStatus> statuses = budgets.stream()
                .map(b -> budgetService.getBudgetStatus(user, b.getCategory(), monthYear))
                .collect(Collectors.toList());
        return ResponseEntity.ok(statuses);
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<BudgetService.BudgetSuggestion>> getBudgetSuggestions(
            @RequestParam String monthYear) {
        User user = getCurrentUser();
        return ResponseEntity.ok(budgetService.getBudgetSuggestions(user, monthYear));
    }
}
