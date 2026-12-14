package com.signbridge.repository;

import com.signbridge.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findTop10ByLearnerIdOrderByCompletedAtDesc(String learnerId);
}
