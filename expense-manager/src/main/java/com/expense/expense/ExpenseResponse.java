package com.expense.expense;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseResponse implements Serializable {
    private Long id;
    private String title;
    private BigDecimal amount;
    private ExpenseCategory category;
    private LocalDate date;
    private boolean recurring;
    private RecurringFrequency recurringFrequency;
    private boolean recurringActive;
    private Long userId;

    public ExpenseResponse() {}

    public ExpenseResponse(Expense expense) {
        this.id = expense.getId();
        this.title = expense.getTitle();
        this.amount = expense.getAmount();
        this.category = expense.getCategory();
        this.date = expense.getDate();
        this.recurring = expense.isRecurring();
        this.recurringFrequency = expense.getRecurringFrequency();
        this.recurringActive = expense.isRecurringActive();
        this.userId = expense.getUser().getId();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public boolean isRecurringActive() {
        return recurringActive;
    }

    public void setRecurringActive(boolean recurringActive) {
        this.recurringActive = recurringActive;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
