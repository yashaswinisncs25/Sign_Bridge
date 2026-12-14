package com.signbridge.repository;

import com.signbridge.entity.QuizQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizQuestionRepository extends JpaRepository<QuizQuestion, Long> {
    List<QuizQuestion> findByCategoryId(Long categoryId);
    List<QuizQuestion> findBySignLanguageIgnoreCase(String signLanguage);
}
