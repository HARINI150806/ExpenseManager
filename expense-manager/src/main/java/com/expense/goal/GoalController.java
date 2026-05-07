package com.expense.goal;

import com.expense.user.User;
import com.expense.user.UserRepository;
import java.util.List;
import java.util.Map;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/goals")
@PreAuthorize("isAuthenticated()")
public class GoalController {
    private final GoalService goalService;
    private final UserRepository userRepository;

    public GoalController(GoalService goalService, UserRepository userRepository) {
        this.goalService = goalService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @PostMapping
    public ResponseEntity<GoalResponse> createGoal(@RequestBody GoalRequest request) {
        User user = getCurrentUser();
        Goal goal = goalService.createGoal(user, request.getName(), request.getDescription(), request.getTargetAmount(), request.getTargetDate(), request.getIcon());
        return ResponseEntity.status(HttpStatus.CREATED).body(new GoalResponse(goal));
    }

    @GetMapping
    public ResponseEntity<List<GoalResponse>> getGoals() {
        User user = getCurrentUser();
        List<Goal> goals = goalService.getUserGoals(user);
        return ResponseEntity.ok(goals.stream().map(GoalResponse::new).collect(Collectors.toList()));
    }

    @GetMapping("/active")
    public ResponseEntity<List<GoalResponse>> getActiveGoals() {
        User user = getCurrentUser();
        List<Goal> goals = goalService.getActiveGoals(user);
        return ResponseEntity.ok(goals.stream().map(GoalResponse::new).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GoalResponse> getGoal(@PathVariable Long id) {
        User user = getCurrentUser();
        Goal goal = goalService.getGoal(id, user);
        return ResponseEntity.ok(new GoalResponse(goal));
    }

    @GetMapping("/{id}/progress")
    public ResponseEntity<GoalService.GoalProgress> getGoalProgress(@PathVariable Long id) {
        User user = getCurrentUser();
        Goal goal = goalService.getGoal(id, user);
        return ResponseEntity.ok(goalService.getGoalProgress(goal));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalResponse> updateGoal(@PathVariable Long id, @RequestBody GoalRequest request) {
        User user = getCurrentUser();
        Goal goal = goalService.updateGoal(id, user, request.getName(), request.getDescription(), request.getTargetAmount(), request.getTargetDate(), request.getIcon());
        return ResponseEntity.ok(new GoalResponse(goal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(@PathVariable Long id) {
        User user = getCurrentUser();
        goalService.deleteGoal(id, user);
        return ResponseEntity.noContent().build();
    }
}
