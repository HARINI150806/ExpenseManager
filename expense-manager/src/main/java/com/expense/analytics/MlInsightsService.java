package com.expense.analytics;

import com.expense.expense.Expense;
import com.expense.expense.ExpenseRepository;
import com.expense.user.User;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class MlInsightsService {
    private final ExpenseRepository expenseRepository;

    public MlInsightsService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    public MlInsightsResponse generateInsights(User user) {
        List<Expense> expenses = expenseRepository.findVisibleByUserOrderByDateDesc(user);
        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        double currentMonthTotal = expenses.stream()
                .filter(e -> YearMonth.from(e.getDate()).equals(currentMonth))
                .mapToDouble(e -> e.getAmount().doubleValue())
                .sum();

        double previousMonthTotal = expenses.stream()
                .filter(e -> YearMonth.from(e.getDate()).equals(previousMonth))
                .mapToDouble(e -> e.getAmount().doubleValue())
                .sum();

        double trendPercentage = previousMonthTotal > 0
                ? ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100.0
                : 0.0;

        Map<YearMonth, Double> monthlyTotals = new LinkedHashMap<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth month = currentMonth.minusMonths(i);
            double total = expenses.stream()
                    .filter(e -> YearMonth.from(e.getDate()).equals(month))
                    .mapToDouble(e -> e.getAmount().doubleValue())
                    .sum();
            monthlyTotals.put(month, total);
        }

        double predictedNextMonthTotal = predictNextMonthWithLinearRegression(new ArrayList<>(monthlyTotals.values()));

        int currentTxCount = (int) expenses.stream()
                .filter(e -> YearMonth.from(e.getDate()).equals(currentMonth))
                .count();

        double avgTransaction = currentTxCount > 0 ? currentMonthTotal / currentTxCount : 0.0;

        Optional<Expense> anomaly = detectAnomaly(expenses);

        Map<String, Double> categoryTotals = new LinkedHashMap<>();
        expenses.stream()
                .filter(e -> YearMonth.from(e.getDate()).equals(currentMonth))
                .forEach(e -> categoryTotals.merge(e.getCategory().name(), e.getAmount().doubleValue(), Double::sum));

        List<Map.Entry<String, Double>> rankedCategories = categoryTotals.entrySet().stream()
                .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))
                .toList();

        String topCategory = rankedCategories.isEmpty() ? "N/A" : rankedCategories.get(0).getKey();
        double topCategoryAmount = rankedCategories.isEmpty() ? 0.0 : rankedCategories.get(0).getValue();

        List<MlInsightsResponse.CategoryShare> categoryShare = rankedCategories.stream()
                .map(entry -> new MlInsightsResponse.CategoryShare(
                        entry.getKey(),
                        entry.getValue(),
                        currentMonthTotal > 0 ? (entry.getValue() / currentMonthTotal) * 100.0 : 0.0))
                .toList();

        List<String> recommendations = buildRecommendations(topCategory, topCategoryAmount, currentMonthTotal, trendPercentage);
        List<MlInsightsResponse.Recommendation> recommendationCards = buildRecommendationCards(
                topCategory,
                topCategoryAmount,
                currentMonthTotal,
                trendPercentage,
                predictedNextMonthTotal,
                anomaly,
                rankedCategories);

        MlInsightsResponse response = new MlInsightsResponse();
        response.setModelName("Time-series Linear Regression + Z-Score Anomaly Detection");
        response.setCurrentMonth(currentMonth.toString());
        response.setCurrentMonthTotal(round2(currentMonthTotal));
        response.setPreviousMonthTotal(round2(previousMonthTotal));
        response.setTrendPercentage(round2(trendPercentage));
        response.setPredictedNextMonthTotal(round2(predictedNextMonthTotal));
        response.setTransactionCount(currentTxCount);
        response.setAverageTransaction(round2(avgTransaction));
        response.setAnomalyTitle(anomaly.map(Expense::getTitle).orElse(null));
        response.setAnomalyAmount(anomaly.map(e -> round2(e.getAmount().doubleValue())).orElse(null));
        response.setTopCategory(topCategory);
        response.setTopCategoryAmount(round2(topCategoryAmount));
        response.setCategoryShare(categoryShare);
        response.setRecommendations(recommendations);
        response.setRecommendationCards(recommendationCards);
        return response;
    }

    private double predictNextMonthWithLinearRegression(List<Double> y) {
        int n = y.size();
        if (n < 2) {
            return n == 1 ? y.get(0) : 0.0;
        }

        double sumX = 0.0;
        double sumY = 0.0;
        double sumXY = 0.0;
        double sumX2 = 0.0;

        for (int i = 0; i < n; i++) {
            double x = i + 1;
            double yi = y.get(i);
            sumX += x;
            sumY += yi;
            sumXY += x * yi;
            sumX2 += x * x;
        }

        double denominator = (n * sumX2) - (sumX * sumX);
        if (denominator == 0.0) {
            return y.get(n - 1);
        }

        double slope = ((n * sumXY) - (sumX * sumY)) / denominator;
        double intercept = (sumY - (slope * sumX)) / n;
        double prediction = intercept + (slope * (n + 1));

        return Math.max(prediction, 0.0);
    }

    private Optional<Expense> detectAnomaly(List<Expense> expenses) {
        if (expenses.size() < 5) {
            return Optional.empty();
        }

        List<Double> amounts = expenses.stream()
                .map(e -> e.getAmount().doubleValue())
                .toList();

        double mean = amounts.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        double variance = amounts.stream()
                .mapToDouble(a -> Math.pow(a - mean, 2))
                .average()
                .orElse(0.0);
        double stdDev = Math.sqrt(variance);

        if (stdDev == 0.0) {
            return Optional.empty();
        }

        return expenses.stream()
                .filter(e -> ((e.getAmount().doubleValue() - mean) / stdDev) >= 2.0)
                .max(Comparator.comparingDouble(e -> e.getAmount().doubleValue()));
    }

    private List<String> buildRecommendations(String topCategory, double topCategoryAmount, double monthTotal, double trendPercentage) {
        List<String> recommendations = new ArrayList<>();

        if (monthTotal > 0 && topCategoryAmount / monthTotal >= 0.4) {
            recommendations.add("Top spending concentration detected in " + topCategory + ". Consider a category cap to reduce risk.");
        }

        if (trendPercentage > 10.0) {
            recommendations.add("Spending increased by " + round2(trendPercentage) + "% vs last month. Review recurring and discretionary expenses.");
        } else if (trendPercentage < -5.0) {
            recommendations.add("Great control: spending is down by " + round2(Math.abs(trendPercentage)) + "% vs last month.");
        }

        recommendations.add("Set weekly check-ins for categories above 25% of monthly spend.");
        return recommendations;
    }

    private List<MlInsightsResponse.Recommendation> buildRecommendationCards(
            String topCategory,
            double topCategoryAmount,
            double monthTotal,
            double trendPercentage,
            double predictedNextMonthTotal,
            Optional<Expense> anomaly,
            List<Map.Entry<String, Double>> rankedCategories) {
        List<MlInsightsResponse.Recommendation> cards = new ArrayList<>();

        if (monthTotal > 0 && topCategoryAmount / monthTotal >= 0.4) {
            double suggestedCap = round2(topCategoryAmount * 0.9);
            double estimatedSavings = round2(topCategoryAmount - suggestedCap);
            cards.add(new MlInsightsResponse.Recommendation(
                    "CATEGORY_CAP",
                    "HIGH",
                    "Cap high concentration category",
                    topCategory + " contributes " + round2((topCategoryAmount / monthTotal) * 100.0) + "% of monthly spend.",
                    "Set next-month cap for " + topCategory + " near INR " + suggestedCap + ".",
                    estimatedSavings));
        }

        if (trendPercentage > 10.0) {
            double overshoot = Math.max(predictedNextMonthTotal - monthTotal, 0.0);
            cards.add(new MlInsightsResponse.Recommendation(
                    "TREND_CORRECTION",
                    "HIGH",
                    "Correct upward spending trend",
                    "Spending is up " + round2(trendPercentage) + "% compared to last month.",
                    "Reduce discretionary categories by 8-12% this month.",
                    round2(overshoot * 0.4)));
        } else if (trendPercentage < -5.0) {
            cards.add(new MlInsightsResponse.Recommendation(
                    "CONTROL_MAINTENANCE",
                    "LOW",
                    "Maintain current spending discipline",
                    "You are spending " + round2(Math.abs(trendPercentage)) + "% less than last month.",
                    "Keep weekly budget reviews and preserve current limits.",
                    0.0));
        }

        if (anomaly.isPresent()) {
            Expense event = anomaly.get();
            double amount = round2(event.getAmount().doubleValue());
            cards.add(new MlInsightsResponse.Recommendation(
                    "ANOMALY_REVIEW",
                    "MEDIUM",
                    "Review unusual transaction",
                    "Detected outlier expense: " + event.getTitle() + " (INR " + amount + ").",
                    "Confirm necessity and tag similar future expenses to a dedicated budget.",
                    round2(amount * 0.2)));
        }

        if (rankedCategories.size() >= 2) {
            String secondCategory = rankedCategories.get(1).getKey();
            double secondAmount = rankedCategories.get(1).getValue();
            cards.add(new MlInsightsResponse.Recommendation(
                    "CATEGORY_SPLIT",
                    "MEDIUM",
                    "Diversify spend concentration",
                    "Top two categories are " + topCategory + " and " + secondCategory + ".",
                    "Set alerts when either category crosses 30% of monthly spend.",
                    round2((topCategoryAmount + secondAmount) * 0.05)));
        }

        cards.add(new MlInsightsResponse.Recommendation(
                "WEEKLY_GOVERNANCE",
                "LOW",
                "Run weekly budget checkpoint",
                "Frequent checks reduce end-of-month spending spikes.",
                "Review top categories every Sunday and rebalance limits if needed.",
                round2(monthTotal * 0.03)));

        return cards.stream().limit(5).toList();
    }
    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
