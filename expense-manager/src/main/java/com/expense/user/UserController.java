package com.expense.user;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
@PreAuthorize("isAuthenticated()")
public class UserController {
    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @GetMapping("/income")
    public ResponseEntity<Map<String, Object>> getMonthlyIncome() {
        User user = getCurrentUser();
        return ResponseEntity.ok(Map.of(
                "monthlyIncome", user.getMonthlyIncome() != null ? user.getMonthlyIncome() : 0,
                "email", user.getEmail()
        ));
    }

    @PostMapping("/income")
    public ResponseEntity<Map<String, Object>> setMonthlyIncome(@RequestBody Map<String, Object> payload) {
        User user = getCurrentUser();
        Object amount = payload.get("monthlyIncome");
        if (amount == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "monthlyIncome is required"));
        }

        try {
            java.math.BigDecimal income = java.math.BigDecimal.valueOf(Double.parseDouble(amount.toString()));
            user.setMonthlyIncome(income);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                    "message", "Monthly income updated successfully",
                    "monthlyIncome", income
            ));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid amount format"));
        }
    }
}
