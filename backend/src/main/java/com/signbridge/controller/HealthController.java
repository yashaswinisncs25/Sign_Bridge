package com.signbridge.controller;

import com.signbridge.repository.CategoryRepository;
import com.signbridge.repository.LessonRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class HealthController {
    private final LessonRepository lessonRepository;
    private final CategoryRepository categoryRepository;

    public HealthController(LessonRepository lessonRepository, CategoryRepository categoryRepository) {
        this.lessonRepository = lessonRepository;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "application", "SignBridge",
                "lessons", lessonRepository.countByPublishedTrue(),
                "categories", categoryRepository.count()
        );
    }
}
