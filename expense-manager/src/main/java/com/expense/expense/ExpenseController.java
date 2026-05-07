package com.expense.expense;

import com.expense.user.User;
import com.expense.user.UserRepository;
import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/expenses")
public class ExpenseController {
    private final ExpenseService expenseService;
    private final UserRepository userRepository;

    public ExpenseController(ExpenseService expenseService, UserRepository userRepository) {
        this.expenseService = expenseService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @PostMapping
    public ResponseEntity<?> createExpense(@RequestBody CreateExpenseRequest request, Principal principal) {
        try {
            User user = getCurrentUser(principal);
            Expense expense = expenseService.createExpense(user, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(new ExpenseResponse(expense));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllExpenses(Principal principal) {
        try {
            User user = getCurrentUser(principal);
            List<Expense> expenses = expenseService.getUserExpenses(user);
            List<ExpenseResponse> responses = expenses.stream()
                    .map(ExpenseResponse::new)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(responses);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getExpenseById(@PathVariable Long id, Principal principal) {
        try {
            User user = getCurrentUser(principal);
            Expense expense = expenseService.getUserExpenses(user).stream()
                    .filter(e -> e.getId().equals(id))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Expense not found"));
            return ResponseEntity.ok(new ExpenseResponse(expense));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateExpense(@PathVariable Long id, @RequestBody CreateExpenseRequest request, Principal principal) {
        try {
            User user = getCurrentUser(principal);
            Expense expense = expenseService.updateExpense(id, user, request);
            return ResponseEntity.ok(new ExpenseResponse(expense));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long id, Principal principal) {
        try {
            User user = getCurrentUser(principal);
            expenseService.deleteExpense(id, user);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/filter")
    public ResponseEntity<?> filterExpenses(
            @RequestParam(required = false) ExpenseCategory category,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            Principal principal) {
        try {
            User user = getCurrentUser(principal);
            LocalDate fromDate = from != null ? LocalDate.parse(from) : LocalDate.now().withDayOfMonth(1);
            LocalDate toDate = to != null ? LocalDate.parse(to) : LocalDate.now();
            
            List<Expense> expenses = expenseService.filterExpenses(user, category, fromDate, toDate);
            List<ExpenseResponse> responses = expenses.stream()
                    .map(ExpenseResponse::new)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(responses);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @PostMapping("/recurring/generate")
    public ResponseEntity<?> generateRecurringExpenses(Principal principal) {
        try {
            User user = getCurrentUser(principal);
            int generatedCount = expenseService.generateRecurringExpensesForCurrentMonth(user);
            return ResponseEntity.ok(Map.of("generatedCount", generatedCount));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/recurring/templates")
    public ResponseEntity<?> getRecurringTemplates(Principal principal) {
        try {
            User user = getCurrentUser(principal);
            List<ExpenseResponse> responses = expenseService.getRecurringTemplates(user)
                    .stream()
                    .map(ExpenseResponse::new)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(responses);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @PutMapping("/recurring/templates/{id}/status")
    public ResponseEntity<?> updateRecurringTemplateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload,
            Principal principal) {
        try {
            User user = getCurrentUser(principal);
            boolean active = Boolean.parseBoolean(String.valueOf(payload.get("active")));
            Expense updated = expenseService.setRecurringTemplateStatus(id, user, active);
            return ResponseEntity.ok(new ExpenseResponse(updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }
}

