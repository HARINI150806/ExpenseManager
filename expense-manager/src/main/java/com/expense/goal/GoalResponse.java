package com.expense.goal;

import java.math.BigDecimal;
import java.time.LocalDate;

public class GoalResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal targetAmount;
    private BigDecimal savedAmount;
    private LocalDate targetDate;
    private String icon;
    private String status;

    public GoalResponse(Goal goal) {
        this.id = goal.getId();
        this.name = goal.getName();
        this.description = goal.getDescription();
        this.targetAmount = goal.getTargetAmount();
        this.savedAmount = goal.getSavedAmount();
        this.targetDate = goal.getTargetDate();
        this.icon = goal.getIcon();
        this.status = goal.getStatus();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getTargetAmount() {
        return targetAmount;
    }

    public BigDecimal getSavedAmount() {
        return savedAmount;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public String getIcon() {
        return icon;
    }

    public String getStatus() {
        return status;
    }
}
