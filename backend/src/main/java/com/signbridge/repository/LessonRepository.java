package com.signbridge.repository;

import com.signbridge.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findByPublishedTrueOrderByTitleAsc();
    List<Lesson> findByTitleContainingIgnoreCaseAndPublishedTrue(String title);
    List<Lesson> findByCategoryIdAndPublishedTrue(Long categoryId);
    List<Lesson> findBySignLanguageIgnoreCaseAndPublishedTrue(String signLanguage);
    List<Lesson> findByDifficultyIgnoreCaseAndPublishedTrue(String difficulty);
    long countByPublishedTrue();
}
