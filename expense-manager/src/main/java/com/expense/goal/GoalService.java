package com.expense.goal;

import com.expense.expense.Expense;
import com.expense.expense.ExpenseRepository;
import com.expense.user.User;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class GoalService {
    private final GoalRepository goalRepository;
    private final ExpenseRepository expenseRepository;

    public GoalService(GoalRepository goalRepository, ExpenseRepository expenseRepository) {
        this.goalRepository = goalRepository;
        this.expenseRepository = expenseRepository;
    }

    public Goal createGoal(User user, String name, String description, BigDecimal targetAmount, LocalDate targetDate, String icon) {
        Goal goal = new Goal();
        goal.setUser(user);
        goal.setName(name);
        goal.setDescription(description);
        goal.setTargetAmount(targetAmount);
        goal.setSavedAmount(BigDecimal.ZERO);
        goal.setTargetDate(targetDate);
        goal.setIcon(icon);
        goal.setStatus("ACTIVE");
        goal.setCreatedAt(LocalDate.now());
        return goalRepository.save(goal);
    }

    public Goal getGoal(Long goalId, User user) {
        Goal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        if (!goal.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Unauthorized");
        }
        return goal;
    }

    public List<Goal> getUserGoals(User user) {
        return goalRepository.findByUser(user);
    }

    public List<Goal> getActiveGoals(User user) {
        return goalRepository.findByUserAndStatus(user, "ACTIVE");
    }

    public Goal updateGoalProgress(Long goalId, User user, BigDecimal newSavedAmount) {
        Goal goal = getGoal(goalId, user);
        goal.setSavedAmount(newSavedAmount);

        if (newSavedAmount.compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus("COMPLETED");
        }

        return goalRepository.save(goal);
    }

    public Goal updateGoal(Long goalId, User user, String name, String description, BigDecimal targetAmount, LocalDate targetDate, String icon) {
        Goal goal = getGoal(goalId, user);
        goal.setName(name);
        goal.setDescription(description);
        goal.setTargetAmount(targetAmount);
        goal.setTargetDate(targetDate);
        goal.setIcon(icon);
        return goalRepository.save(goal);
    }

    public void deleteGoal(Long goalId, User user) {
        Goal goal = getGoal(goalId, user);
        goalRepository.delete(goal);
    }

    public GoalProgress getGoalProgress(Goal goal) {
        BigDecimal targetAmount = goal.getTargetAmount();
        
        // Calculate saved amount as: monthly income - current month expenses
        BigDecimal monthlyIncome = goal.getUser().getMonthlyIncome() != null 
            ? goal.getUser().getMonthlyIncome() 
            : BigDecimal.ZERO;
        
        YearMonth currentMonth = YearMonth.now();
        LocalDate from = currentMonth.atDay(1);
        LocalDate to = currentMonth.atEndOfMonth();
        
        List<Expense> currentMonthExpenses = expenseRepository.findVisibleByUserAndDateBetween(goal.getUser(), from, to);
        BigDecimal totalExpenses = currentMonthExpenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal currentSaved = monthlyIncome.subtract(totalExpenses);
        if (currentSaved.compareTo(BigDecimal.ZERO) < 0) {
            currentSaved = BigDecimal.ZERO;
        }
        
        // Add previously saved amount from before this month
        BigDecimal savedAmount = goal.getSavedAmount().add(currentSaved);

        int percentageComplete = targetAmount.compareTo(BigDecimal.ZERO) > 0
                ? savedAmount.multiply(BigDecimal.valueOf(100))
                        .divide(targetAmount, 2, RoundingMode.HALF_UP)
                        .intValue()
                : 0;

        BigDecimal remaining = targetAmount.subtract(savedAmount);
        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            remaining = BigDecimal.ZERO;
        }

        LocalDate today = LocalDate.now();
        LocalDate targetDate = goal.getTargetDate();
        long daysRemaining = ChronoUnit.DAYS.between(today, targetDate);
        double monthsRemaining = daysRemaining / 30.0;

        double monthlyNeeded = daysRemaining > 0
                ? remaining.doubleValue() / Math.max(monthsRemaining, 0.1)
                : remaining.doubleValue();

        return new GoalProgress(goal.getId(), goal.getName(), percentageComplete, savedAmount, targetAmount, remaining, daysRemaining, round2(monthlyNeeded), monthlyIncome, totalExpenses);
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    public static class GoalProgress {
        private Long goalId;
        private String goalName;
        private int percentageComplete;
        private BigDecimal savedAmount;
        private BigDecimal targetAmount;
        private BigDecimal remaining;
        private long daysRemaining;
        private double monthlyNeeded;
        private BigDecimal monthlyIncome;
        private BigDecimal currentMonthExpenses;

        public GoalProgress(Long goalId, String goalName, int percentageComplete, BigDecimal savedAmount, BigDecimal targetAmount, BigDecimal remaining, long daysRemaining, double monthlyNeeded, BigDecimal monthlyIncome, BigDecimal currentMonthExpenses) {
            this.goalId = goalId;
            this.goalName = goalName;
            this.percentageComplete = percentageComplete;
            this.savedAmount = savedAmount;
            this.targetAmount = targetAmount;
            this.remaining = remaining;
            this.daysRemaining = daysRemaining;
            this.monthlyNeeded = monthlyNeeded;
            this.monthlyIncome = monthlyIncome;
            this.currentMonthExpenses = currentMonthExpenses;
        }

        public Long getGoalId() {
            return goalId;
        }

        public String getGoalName() {
            return goalName;
        }

        public int getPercentageComplete() {
            return percentageComplete;
        }

        public BigDecimal getSavedAmount() {
            return savedAmount;
        }

        public BigDecimal getTargetAmount() {
            return targetAmount;
        }

        public BigDecimal getRemaining() {
            return remaining;
        }

        public long getDaysRemaining() {
            return daysRemaining;
        }

        public double getMonthlyNeeded() {
            return monthlyNeeded;
        }

        public BigDecimal getMonthlyIncome() {
            return monthlyIncome;
        }

        public BigDecimal getCurrentMonthExpenses() {
            return currentMonthExpenses;
        }
    }
}
