package com.expense.insight;

import com.expense.user.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    Optional<Prediction> findByUserAndMonthYear(User user, String monthYear);
}
