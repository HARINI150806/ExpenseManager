package com.expense.expense;

import com.expense.user.User;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class ExpenseService {
    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    public Expense createExpense(User user, CreateExpenseRequest request) {
        Expense expense = new Expense();
        expense.setUser(user);
        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDate(request.getDate());
        expense.setRecurring(request.isRecurring());

        if (request.isRecurring()) {
            expense.setRecurringFrequency(
                    request.getRecurringFrequency() != null ? request.getRecurringFrequency() : RecurringFrequency.MONTHLY
            );
            expense.setRecurringActive(request.getRecurringActive() == null || request.getRecurringActive());
        } else {
            expense.setRecurringFrequency(RecurringFrequency.NONE);
            expense.setRecurringActive(false);
        }

        expense.setRecurringSourceId(null);
        return expenseRepository.save(expense);
    }

    public Expense updateExpense(Long expenseId, User user, CreateExpenseRequest request) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new IllegalArgumentException("Expense not found"));
        
        if (!expense.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }

        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDate(request.getDate());
        expense.setRecurring(request.isRecurring());

        if (request.isRecurring()) {
            expense.setRecurringFrequency(
                    request.getRecurringFrequency() != null ? request.getRecurringFrequency() : RecurringFrequency.MONTHLY
            );
            expense.setRecurringActive(request.getRecurringActive() == null || request.getRecurringActive());
        } else {
            expense.setRecurringFrequency(RecurringFrequency.NONE);
            expense.setRecurringActive(false);
        }

        if (!request.isRecurring()) {
            expense.setRecurringSourceId(null);
        }
        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long expenseId, User user) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new IllegalArgumentException("Expense not found"));
        
        if (!expense.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }
        
        expenseRepository.deleteById(expenseId);
    }

    public List<Expense> getUserExpenses(User user) {
        return expenseRepository.findVisibleByUserOrderByDateDesc(user);
    }

    public List<Expense> getExpensesByDateRange(User user, LocalDate from, LocalDate to) {
        return expenseRepository.findVisibleByUserAndDateBetween(user, from, to);
    }

    public List<Expense> filterExpenses(User user, ExpenseCategory category, LocalDate from, LocalDate to) {
        List<Expense> expenses = expenseRepository.findVisibleByUserAndDateBetween(user, from, to);
        return expenses.stream()
                .filter(e -> category == null || e.getCategory().equals(category))
                .collect(Collectors.toList());
    }

    public List<Expense> getRecurringTemplates(User user) {
        return expenseRepository.findByUserAndRecurringTrueAndRecurringSourceIdIsNullOrderByCreatedAtDesc(user);
    }

    public Expense setRecurringTemplateStatus(Long templateId, User user, boolean active) {
        Expense template = expenseRepository.findByIdAndUserAndRecurringTrueAndRecurringSourceIdIsNull(templateId, user)
                .orElseThrow(() -> new IllegalArgumentException("Recurring template not found"));

        template.setRecurringActive(active);

        if (!active) {
            expenseRepository.deleteByUserAndRecurringSourceId(user, template.getId());
        }

        return expenseRepository.save(template);
    }

    public int generateRecurringExpensesForCurrentMonth(User user) {
        YearMonth currentMonth = YearMonth.now();
        LocalDate monthEnd = currentMonth.atEndOfMonth();

        List<Expense> recurringTemplates = expenseRepository.findByUserAndRecurringTrueAndRecurringSourceIdIsNull(user);
        List<Expense> generatedExpenses = new ArrayList<>();

        for (Expense template : recurringTemplates) {
            boolean isLegacyTemplate = template.getRecurringFrequency() == null && template.isRecurring();
            boolean isActiveTemplate = template.isRecurringActive() || isLegacyTemplate;

            if (!isActiveTemplate || template.getDate() == null || template.getDate().isAfter(monthEnd)) {
                continue;
            }

            RecurringFrequency frequency = template.getRecurringFrequency() != null
                    ? template.getRecurringFrequency()
                    : RecurringFrequency.MONTHLY;

            if (frequency == RecurringFrequency.NONE) {
                continue;
            }

            List<LocalDate> generationDates = getGenerationDatesForMonth(template, frequency, currentMonth);
            Set<LocalDate> uniqueDates = new HashSet<>(generationDates);

            for (LocalDate generatedDate : uniqueDates) {
                if (template.getDate().isAfter(generatedDate)) {
                    continue;
                }

                boolean alreadyGenerated = expenseRepository.existsByUserAndRecurringSourceIdAndDate(
                        user,
                        template.getId(),
                        generatedDate
                );

                if (alreadyGenerated) {
                    continue;
                }

                Expense generated = new Expense();
                generated.setUser(user);
                generated.setTitle(template.getTitle());
                generated.setAmount(template.getAmount());
                generated.setCategory(template.getCategory());
                generated.setDate(generatedDate);
                generated.setRecurring(true);
                generated.setRecurringFrequency(frequency);
                generated.setRecurringActive(true);
                generated.setRecurringSourceId(template.getId());
                generatedExpenses.add(generated);
            }
        }

        if (!generatedExpenses.isEmpty()) {
            expenseRepository.saveAll(generatedExpenses);
        }

        return generatedExpenses.size();
    }

    private List<LocalDate> getGenerationDatesForMonth(Expense template, RecurringFrequency frequency, YearMonth currentMonth) {
        List<LocalDate> dates = new ArrayList<>();
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate monthEnd = currentMonth.atEndOfMonth();

        switch (frequency) {
            case WEEKLY:
                LocalDate cursor = monthStart;
                while (!cursor.isAfter(monthEnd)) {
                    if (cursor.getDayOfWeek() == template.getDate().getDayOfWeek()) {
                        dates.add(cursor);
                    }
                    cursor = cursor.plusDays(1);
                }
                break;

            case YEARLY:
                if (template.getDate().getMonth() == monthStart.getMonth()) {
                    int yearlyDay = Math.min(template.getDate().getDayOfMonth(), monthEnd.getDayOfMonth());
                    dates.add(currentMonth.atDay(yearlyDay));
                }
                break;

            case MONTHLY:
            default:
                int dayOfMonth = Math.min(template.getDate().getDayOfMonth(), monthEnd.getDayOfMonth());
                dates.add(currentMonth.atDay(dayOfMonth));
                break;
        }

        return dates;
    }
}
