package com.expense.expense;

import com.expense.user.User;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByUserOrderByDateDesc(User user);

    List<Expense> findByUserAndDateBetween(User user, LocalDate from, LocalDate to);

    @Query("select e from Expense e where e.user = :user and (e.recurring = false or e.recurringSourceId is not null) order by e.date desc")
    List<Expense> findVisibleByUserOrderByDateDesc(@Param("user") User user);

    @Query("select e from Expense e where e.user = :user and e.date between :from and :to and (e.recurring = false or e.recurringSourceId is not null)")
    List<Expense> findVisibleByUserAndDateBetween(@Param("user") User user, @Param("from") LocalDate from, @Param("to") LocalDate to);

    Optional<Expense> findByIdAndUser(Long id, User user);

    List<Expense> findByUserAndCategory(User user, ExpenseCategory category);

    List<Expense> findByUserAndRecurringTrueAndRecurringSourceIdIsNull(User user);

    List<Expense> findByUserAndRecurringTrueAndRecurringSourceIdIsNullOrderByCreatedAtDesc(User user);

    Optional<Expense> findByIdAndUserAndRecurringTrueAndRecurringSourceIdIsNull(Long id, User user);

    boolean existsByUserAndRecurringSourceIdAndDateBetween(User user, Long recurringSourceId, LocalDate from, LocalDate to);

    boolean existsByUserAndRecurringSourceIdAndDate(User user, Long recurringSourceId, LocalDate date);

    void deleteByUserAndRecurringSourceId(User user, Long recurringSourceId);
}
