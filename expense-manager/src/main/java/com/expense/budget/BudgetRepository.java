package com.expense.budget;

import com.expense.user.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    Optional<Budget> findByUserAndCategoryAndMonthYear(User user, String category, String monthYear);
    List<Budget> findByUserAndMonthYear(User user, String monthYear);
    List<Budget> findByUser(User user);
}
