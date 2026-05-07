package com.expense.analytics;

import com.expense.user.User;
import com.expense.user.UserRepository;
import java.security.Principal;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/insights")
public class MlInsightsController {
    private final MlInsightsService mlInsightsService;
    private final UserRepository userRepository;

    public MlInsightsController(MlInsightsService mlInsightsService, UserRepository userRepository) {
        this.mlInsightsService = mlInsightsService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @GetMapping("/ml")
    public ResponseEntity<?> getMlInsights(Principal principal) {
        try {
            User user = getCurrentUser(principal);
            MlInsightsResponse response = mlInsightsService.generateInsights(user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        }
    }
}
