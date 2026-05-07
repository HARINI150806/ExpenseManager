package com.expense.budget;

import java.math.BigDecimal;

public class BudgetRequest {
    private String category;
    private BigDecimal limitAmount;
    private String monthYear;

    public BudgetRequest() {}

    public BudgetRequest(String category, BigDecimal limitAmount, String monthYear) {
        this.category = category;
        this.limitAmount = limitAmount;
        this.monthYear = monthYear;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public BigDecimal getLimitAmount() { return limitAmount; }
    public void setLimitAmount(BigDecimal limitAmount) { this.limitAmount = limitAmount; }

    public String getMonthYear() { return monthYear; }
    public void setMonthYear(String monthYear) { this.monthYear = monthYear; }
}
