package com.expense.insight;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/insights")
public class InsightController {

    @GetMapping
    public List<String> insights() {
        return List.of(
                "AI alert rule engine placeholder",
                "Auto-categorization placeholder",
                "Prediction placeholder"
        );
    }
}
