package com.expense.budget;

import com.expense.expense.Expense;
import com.expense.expense.ExpenseCategory;
import com.expense.expense.ExpenseRepository;
import com.expense.user.User;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
public class BudgetService {
    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;

    public BudgetService(BudgetRepository budgetRepository, ExpenseRepository expenseRepository) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
    }

    public Budget createOrUpdateBudget(User user, String category, BigDecimal limitAmount, String monthYear) {
        Budget budget = budgetRepository
                .findByUserAndCategoryAndMonthYear(user, category, monthYear)
                .orElse(new Budget());

        budget.setUser(user);
        budget.setCategory(category);
        budget.setLimitAmount(limitAmount);
        budget.setMonthYear(monthYear);

        return budgetRepository.save(budget);
    }

    public Budget getBudget(Long budgetId, User user) {
        Budget budget = budgetRepository.findById(budgetId)
                .orElseThrow(() -> new IllegalArgumentException("Budget not found"));

        if (!budget.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }

        return budget;
    }

    public List<Budget> getBudgetsByMonthYear(User user, String monthYear) {
        return budgetRepository.findByUserAndMonthYear(user, monthYear);
    }

    public List<Budget> getAllBudgets(User user) {
        return budgetRepository.findByUser(user);
    }

    public void deleteBudget(Long budgetId, User user) {
        Budget budget = getBudget(budgetId, user);
        budgetRepository.deleteById(budgetId);
    }

    public BigDecimal getSpentAmount(User user, String category, String monthYear) {
        YearMonth ym = YearMonth.parse(monthYear);
        LocalDate from = ym.atDay(1);
        LocalDate to = ym.atEndOfMonth();

        List<Expense> expenses = expenseRepository.findVisibleByUserAndDateBetween(user, from, to);

        return expenses.stream()
                .filter(e -> e.getCategory().name().equals(category))
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BudgetStatus getBudgetStatus(User user, String category, String monthYear) {
        Budget budget = budgetRepository.findByUserAndCategoryAndMonthYear(user, category, monthYear)
                .orElse(null);

        if (budget == null) {
            return new BudgetStatus(category, monthYear, null, BigDecimal.ZERO, null, 0);
        }

        BigDecimal spent = getSpentAmount(user, category, monthYear);
        BigDecimal remaining = budget.getLimitAmount().subtract(spent);
        int percentageUsed = budget.getLimitAmount().compareTo(BigDecimal.ZERO) > 0
                ? (int) ((spent.doubleValue() / budget.getLimitAmount().doubleValue()) * 100)
                : 0;
        boolean exceeded = spent.compareTo(budget.getLimitAmount()) > 0;

        return new BudgetStatus(
                category,
                monthYear,
                budget.getLimitAmount(),
                spent,
                remaining,
                percentageUsed,
                exceeded
        );
    }

    public List<BudgetSuggestion> getBudgetSuggestions(User user, String monthYear) {
        YearMonth targetMonth = YearMonth.parse(monthYear);
        Set<String> categories = new LinkedHashSet<>();

        Arrays.stream(ExpenseCategory.values()).forEach(c -> categories.add(c.name()));
        budgetRepository.findByUserAndMonthYear(user, monthYear)
                .forEach(b -> categories.add(b.getCategory()));

        List<BudgetSuggestion> suggestions = new ArrayList<>();

        for (String category : categories) {
            List<Double> history = new ArrayList<>();
            int nonZeroMonths = 0;

            for (int i = 6; i >= 1; i--) {
                YearMonth month = targetMonth.minusMonths(i);
                double total = getSpentAmount(user, category, month.toString()).doubleValue();
                history.add(total);
                if (total > 0) {
                    nonZeroMonths++;
                }
            }

            double weightedAverage = calculateWeightedAverage(history);
            double trendPercentage = calculateTrend(history);

            YearMonth sameMonthLastYear = targetMonth.minusYears(1);
            double seasonalityReference = getSpentAmount(user, category, sameMonthLastYear.toString()).doubleValue();

            double tuned = weightedAverage;
            if (seasonalityReference > 0) {
                tuned = (weightedAverage * 0.85) + (seasonalityReference * 0.15);
            }

            if (trendPercentage > 10.0) {
                tuned = tuned * 1.08;
            } else if (trendPercentage < -10.0) {
                tuned = tuned * 0.95;
            }

            Budget existing = budgetRepository.findByUserAndCategoryAndMonthYear(user, category, monthYear).orElse(null);
            double currentLimit = existing != null ? existing.getLimitAmount().doubleValue() : 0.0;

            if (tuned <= 0 && currentLimit <= 0 && nonZeroMonths == 0) {
                continue;
            }

            double floor = currentLimit > 0 ? currentLimit * 0.7 : 300.0;
            double ceiling = currentLimit > 0 ? currentLimit * 1.3 : Math.max(tuned, 1000.0);
            double suggestedLimit = clamp(roundToNearest50(Math.max(tuned, 300.0)), floor, ceiling);
            double estimatedSavings = currentLimit > suggestedLimit ? (currentLimit - suggestedLimit) : 0.0;

            String confidence = computeConfidence(nonZeroMonths, history);
            String rationale = "Based on last 6 months, trend "
                    + (trendPercentage >= 0 ? "+" : "") + round2(trendPercentage)
                    + "%, with " + nonZeroMonths + " active months and recent-weighted spend behavior.";

            suggestions.add(new BudgetSuggestion(
                    category,
                    BigDecimal.valueOf(round2(suggestedLimit)),
                    existing != null ? existing.getLimitAmount() : null,
                    confidence,
                    rationale,
                    BigDecimal.valueOf(round2(estimatedSavings))
            ));
        }

        return suggestions;
    }

    private double calculateWeightedAverage(List<Double> values) {
        if (values.isEmpty()) {
            return 0.0;
        }
        double weightedSum = 0.0;
        double totalWeight = 0.0;
        for (int i = 0; i < values.size(); i++) {
            double weight = i + 1;
            weightedSum += values.get(i) * weight;
            totalWeight += weight;
        }
        return totalWeight > 0 ? weightedSum / totalWeight : 0.0;
    }

    private double calculateTrend(List<Double> values) {
        if (values.size() < 2) {
            return 0.0;
        }
        double start = values.get(0);
        double end = values.get(values.size() - 1);
        if (start <= 0) {
            return end > 0 ? 100.0 : 0.0;
        }
        return ((end - start) / start) * 100.0;
    }

    private String computeConfidence(int nonZeroMonths, List<Double> values) {
        if (values.isEmpty()) {
            return "LOW";
        }

        double mean = values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        double variance = values.stream()
                .mapToDouble(v -> Math.pow(v - mean, 2))
                .average()
                .orElse(0.0);
        double stdDev = Math.sqrt(variance);
        double cv = mean > 0 ? (stdDev / mean) : 1.0;

        if (nonZeroMonths >= 5 && cv <= 0.45) {
            return "HIGH";
        }
        if (nonZeroMonths >= 3 && cv <= 0.9) {
            return "MEDIUM";
        }
        return "LOW";
    }

    private double roundToNearest50(double value) {
        return Math.round(value / 50.0) * 50.0;
    }

    private double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private double round2(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    public static class BudgetStatus {
        private String category;
        private String monthYear;
        private BigDecimal limitAmount;
        private BigDecimal spent;
        private BigDecimal remaining;
        private int percentageUsed;
        private boolean exceeded;

        public BudgetStatus(String category, String monthYear, BigDecimal limitAmount, BigDecimal spent,
                BigDecimal remaining, int percentageUsed) {
            this.category = category;
            this.monthYear = monthYear;
            this.limitAmount = limitAmount;
            this.spent = spent;
            this.remaining = remaining;
            this.percentageUsed = percentageUsed;
            this.exceeded = false;
        }

        public BudgetStatus(String category, String monthYear, BigDecimal limitAmount, BigDecimal spent,
                BigDecimal remaining, int percentageUsed, boolean exceeded) {
            this.category = category;
            this.monthYear = monthYear;
            this.limitAmount = limitAmount;
            this.spent = spent;
            this.remaining = remaining;
            this.percentageUsed = percentageUsed;
            this.exceeded = exceeded;
        }

        public String getCategory() { return category; }
        public String getMonthYear() { return monthYear; }
        public BigDecimal getLimitAmount() { return limitAmount; }
        public BigDecimal getSpent() { return spent; }
        public BigDecimal getRemaining() { return remaining; }
        public int getPercentageUsed() { return percentageUsed; }
        public boolean isExceeded() { return exceeded; }
    }

    public static class BudgetSuggestion {
        private String category;
        private BigDecimal suggestedLimit;
        private BigDecimal currentLimit;
        private String confidence;
        private String rationale;
        private BigDecimal estimatedSavings;

        public BudgetSuggestion(String category, BigDecimal suggestedLimit, BigDecimal currentLimit,
                String confidence, String rationale, BigDecimal estimatedSavings) {
            this.category = category;
            this.suggestedLimit = suggestedLimit;
            this.currentLimit = currentLimit;
            this.confidence = confidence;
            this.rationale = rationale;
            this.estimatedSavings = estimatedSavings;
        }

        public String getCategory() { return category; }
        public BigDecimal getSuggestedLimit() { return suggestedLimit; }
        public BigDecimal getCurrentLimit() { return currentLimit; }
        public String getConfidence() { return confidence; }
        public String getRationale() { return rationale; }
        public BigDecimal getEstimatedSavings() { return estimatedSavings; }
    }
}
