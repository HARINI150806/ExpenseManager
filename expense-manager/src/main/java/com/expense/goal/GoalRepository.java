package com.expense.goal;

import com.expense.user.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUser(User user);

    List<Goal> findByUserAndStatus(User user, String status);

    Optional<Goal> findByIdAndUser(Long id, User user);
}
