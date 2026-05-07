package com.expense.expense;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CreateExpenseRequest {
    private String title;
    private BigDecimal amount;
    private ExpenseCategory category;
    private LocalDate date;
    private boolean recurring;
    private RecurringFrequency recurringFrequency;
    private Boolean recurringActive;

    public CreateExpenseRequest() {}

    public CreateExpenseRequest(String title, BigDecimal amount, ExpenseCategory category, LocalDate date, boolean recurring) {
        this.title = title;
        this.amount = amount;
        this.category = category;
        this.date = date;
        this.recurring = recurring;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public ExpenseCategory getCategory() {
        return category;
    }

    public void setCategory(ExpenseCategory category) {
        this.category = category;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public boolean isRecurring() {
        return recurring;
    }

    public void setRecurring(boolean recurring) {
        this.recurring = recurring;
    }

    public RecurringFrequency getRecurringFrequency() {
        return recurringFrequency;
    }

    public void setRecurringFrequency(RecurringFrequency recurringFrequency) {
        this.recurringFrequency = recurringFrequency;
    }

    public Boolean getRecurringActive() {
        return recurringActive;
    }

    public void setRecurringActive(Boolean recurringActive) {
        this.recurringActive = recurringActive;
    }
}
