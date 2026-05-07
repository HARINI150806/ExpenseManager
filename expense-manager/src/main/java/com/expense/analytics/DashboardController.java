package com.expense.analytics;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        return Map.of(
                "totalThisMonth", 0,
                "topCategory", "N/A",
                "message", "Analytics module scaffold is ready"
        );
    }
}
