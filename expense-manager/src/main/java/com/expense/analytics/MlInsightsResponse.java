package com.expense.analytics;

import java.util.List;

public class MlInsightsResponse {
    private String modelName;
    private String currentMonth;
    private double currentMonthTotal;
    private double previousMonthTotal;
    private double trendPercentage;
    private double predictedNextMonthTotal;
    private int transactionCount;
    private double averageTransaction;
    private String anomalyTitle;
    private Double anomalyAmount;
    private String topCategory;
    private double topCategoryAmount;
    private List<CategoryShare> categoryShare;
    private List<String> recommendations;
    private List<Recommendation> recommendationCards;

    public static class CategoryShare {
        private String category;
        private double amount;
        private double percentage;

        public CategoryShare(String category, double amount, double percentage) {
            this.category = category;
            this.amount = amount;
            this.percentage = percentage;
        }

        public String getCategory() {
            return category;
        }

        public double getAmount() {
            return amount;
        }

        public double getPercentage() {
            return percentage;
        }
    }

    public static class Recommendation {
        private String type;
        private String priority;
        private String title;
        private String rationale;
        private String action;
        private Double estimatedMonthlySavings;

        public Recommendation(String type, String priority, String title, String rationale, String action, Double estimatedMonthlySavings) {
            this.type = type;
            this.priority = priority;
            this.title = title;
            this.rationale = rationale;
            this.action = action;
            this.estimatedMonthlySavings = estimatedMonthlySavings;
        }

        public String getType() {
            return type;
        }

        public String getPriority() {
            return priority;
        }

        public String getTitle() {
            return title;
        }

        public String getRationale() {
            return rationale;
        }

        public String getAction() {
            return action;
        }

        public Double getEstimatedMonthlySavings() {
            return estimatedMonthlySavings;
        }
    }

    public String getModelName() {
        return modelName;
    }

    public void setModelName(String modelName) {
        this.modelName = modelName;
    }

    public String getCurrentMonth() {
        return currentMonth;
    }

    public void setCurrentMonth(String currentMonth) {
        this.currentMonth = currentMonth;
    }

    public double getCurrentMonthTotal() {
        return currentMonthTotal;
    }

    public void setCurrentMonthTotal(double currentMonthTotal) {
        this.currentMonthTotal = currentMonthTotal;
    }

    public double getPreviousMonthTotal() {
        return previousMonthTotal;
    }

    public void setPreviousMonthTotal(double previousMonthTotal) {
        this.previousMonthTotal = previousMonthTotal;
    }

    public double getTrendPercentage() {
        return trendPercentage;
    }

    public void setTrendPercentage(double trendPercentage) {
        this.trendPercentage = trendPercentage;
    }

    public double getPredictedNextMonthTotal() {
        return predictedNextMonthTotal;
    }

    public void setPredictedNextMonthTotal(double predictedNextMonthTotal) {
        this.predictedNextMonthTotal = predictedNextMonthTotal;
    }

    public int getTransactionCount() {
        return transactionCount;
    }

    public void setTransactionCount(int transactionCount) {
        this.transactionCount = transactionCount;
    }

    public double getAverageTransaction() {
        return averageTransaction;
    }

    public void setAverageTransaction(double averageTransaction) {
        this.averageTransaction = averageTransaction;
    }

    public String getAnomalyTitle() {
        return anomalyTitle;
    }

    public void setAnomalyTitle(String anomalyTitle) {
        this.anomalyTitle = anomalyTitle;
    }

    public Double getAnomalyAmount() {
        return anomalyAmount;
    }

    public void setAnomalyAmount(Double anomalyAmount) {
        this.anomalyAmount = anomalyAmount;
    }

    public String getTopCategory() {
        return topCategory;
    }

    public void setTopCategory(String topCategory) {
        this.topCategory = topCategory;
    }

    public double getTopCategoryAmount() {
        return topCategoryAmount;
    }

    public void setTopCategoryAmount(double topCategoryAmount) {
        this.topCategoryAmount = topCategoryAmount;
    }

    public List<CategoryShare> getCategoryShare() {
        return categoryShare;
    }

    public void setCategoryShare(List<CategoryShare> categoryShare) {
        this.categoryShare = categoryShare;
    }

    public List<String> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<String> recommendations) {
        this.recommendations = recommendations;
    }

    public List<Recommendation> getRecommendationCards() {
        return recommendationCards;
    }

    public void setRecommendationCards(List<Recommendation> recommendationCards) {
        this.recommendationCards = recommendationCards;
    }
}
