package com.signbridge.repository;

import com.signbridge.entity.UserProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserProgressRepository extends JpaRepository<UserProgress, Long> {
    List<UserProgress> findByLearnerId(String learnerId);
    Optional<UserProgress> findByLearnerIdAndLessonId(String learnerId, Long lessonId);
    long countByLearnerIdAndCompletedTrue(String learnerId);
}
