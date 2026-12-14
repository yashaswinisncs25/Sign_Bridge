package com.signbridge.controller;

import com.signbridge.entity.*;
import com.signbridge.repository.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final LearnerProfileRepository profileRepository;
    private final LessonRepository lessonRepository;
    private final CategoryRepository categoryRepository;
    private final UserProgressRepository progressRepository;
    private final QuizAttemptRepository attemptRepository;

    public DashboardController(LearnerProfileRepository profileRepository,
                               LessonRepository lessonRepository,
                               CategoryRepository categoryRepository,
                               UserProgressRepository progressRepository,
                               QuizAttemptRepository attemptRepository) {
        this.profileRepository = profileRepository;
        this.lessonRepository = lessonRepository;
        this.categoryRepository = categoryRepository;
        this.progressRepository = progressRepository;
        this.attemptRepository = attemptRepository;
    }

    @GetMapping
    public Map<String, Object> dashboard(@RequestParam(defaultValue = "default") String learnerId) {
        LearnerProfile profile = profileRepository.findByLearnerId(learnerId).orElseGet(() -> {
            LearnerProfile p = new LearnerProfile();
            p.setLearnerId(learnerId);
            return profileRepository.save(p);
        });

        List<Lesson> lessons = lessonRepository.findByPublishedTrueOrderByTitleAsc();
        List<Category> categories = categoryRepository.findAllByOrderByDisplayOrderAscNameAsc();
        List<UserProgress> progressList = progressRepository.findByLearnerId(learnerId);
        List<QuizAttempt> recentAttempts = attemptRepository.findTop10ByLearnerIdOrderByCompletedAtDesc(learnerId);

        Map<Long, UserProgress> progressMap = new HashMap<>();
        for (UserProgress up : progressList) {
            progressMap.put(up.getLessonId(), up);
        }

        long completedCount = progressList.stream().filter(UserProgress::isCompleted).count();
        long bookmarkedCount = progressList.stream().filter(UserProgress::isBookmarked).count();
        int totalLessons = lessons.size();
        int completionPercent = totalLessons > 0 ? (int) Math.round((completedCount * 100.0) / totalLessons) : 0;

        int level = (profile.getTotalXp() / 150) + 1;
        int xpInCurrentLevel = profile.getTotalXp() % 150;

        List<Map<String, Object>> categoryProgress = new ArrayList<>();
        for (Category cat : categories) {
            List<Lesson> catLessons = lessons.stream()
                    .filter(l -> l.getCategory() != null && cat.getId().equals(l.getCategory().getId()))
                    .toList();
            long catCompleted = catLessons.stream()
                    .filter(l -> progressMap.containsKey(l.getId()) && progressMap.get(l.getId()).isCompleted())
                    .count();
            int pct = catLessons.isEmpty() ? 0 : (int) Math.round((catCompleted * 100.0) / catLessons.size());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", cat.getId());
            row.put("name", cat.getName());
            row.put("description", cat.getDescription());
            row.put("icon", cat.getIcon());
            row.put("color", cat.getColor());
            row.put("totalLessons", catLessons.size());
            row.put("completedLessons", catCompleted);
            row.put("percent", pct);
            categoryProgress.add(row);
        }

        Lesson spotlight = lessons.isEmpty() ? null : lessons.get(0);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("profile", profile);
        response.put("level", level);
        response.put("xpInCurrentLevel", xpInCurrentLevel);
        response.put("xpForNextLevel", 150);
        response.put("totalLessons", totalLessons);
        response.put("completedLessons", completedCount);
        response.put("bookmarkedLessons", bookmarkedCount);
        response.put("completionPercent", completionPercent);
        response.put("categoryProgress", categoryProgress);
        response.put("progressList", progressList);
        response.put("recentQuizAttempts", recentAttempts);
        response.put("spotlightLesson", spotlight);
        return response;
    }
}
