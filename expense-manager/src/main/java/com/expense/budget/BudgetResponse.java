package com.expense.budget;

import java.math.BigDecimal;

public class BudgetResponse {
    private Long id;
    private String category;
    private BigDecimal limitAmount;
    private String monthYear;

    public BudgetResponse(Budget budget) {
        this.id = budget.getId();
        this.category = budget.getCategory();
        this.limitAmount = budget.getLimitAmount();
        this.monthYear = budget.getMonthYear();
    }

    public Long getId() { return id; }
    public String getCategory() { return category; }
    public BigDecimal getLimitAmount() { return limitAmount; }
    public String getMonthYear() { return monthYear; }
}
