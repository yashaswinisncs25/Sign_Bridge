package com.signbridge.controller;

import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.QuizAttempt;
import com.signbridge.entity.QuizQuestion;
import com.signbridge.repository.QuizAttemptRepository;
import com.signbridge.repository.QuizQuestionRepository;
import com.signbridge.service.ProfileActivityService;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {
    private final QuizQuestionRepository questionRepository;
    private final QuizAttemptRepository attemptRepository;
    private final ProfileActivityService activityService;

    public QuizController(QuizQuestionRepository questionRepository,
                          QuizAttemptRepository attemptRepository,
                          ProfileActivityService activityService) {
        this.questionRepository = questionRepository;
        this.attemptRepository = attemptRepository;
        this.activityService = activityService;
    }

    @GetMapping
    public List<QuizQuestion> getQuestions(@RequestParam(required = false) Long categoryId,
                                           @RequestParam(required = false) String language,
                                           @RequestParam(defaultValue = "8") int limit) {
        List<QuizQuestion> all = categoryId != null
                ? questionRepository.findByCategoryId(categoryId)
                : questionRepository.findAll();
        List<QuizQuestion> filtered = new ArrayList<>(all.stream()
                .filter(q -> language == null || language.isBlank() || "ALL".equalsIgnoreCase(language)
                        || language.equalsIgnoreCase(q.getSignLanguage()))
                .toList());
        Collections.shuffle(filtered);
        return filtered.stream().limit(Math.max(1, limit)).toList();
    }

    @PostMapping("/submit")
    public Map<String, Object> submit(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        int score = Math.max(0, Integer.parseInt(String.valueOf(body.getOrDefault("score", 0))));
        int totalQuestions = Math.max(1, Integer.parseInt(String.valueOf(body.getOrDefault("totalQuestions", 1))));
        score = Math.min(score, totalQuestions);
        String categoryName = String.valueOf(body.getOrDefault("categoryName", "Mixed Challenge"));

        int xpEarned = score * 20 + (score == totalQuestions ? 30 : 0);

        QuizAttempt attempt = new QuizAttempt();
        attempt.setLearnerId(learnerId);
        attempt.setScore(score);
        attempt.setTotalQuestions(totalQuestions);
        attempt.setXpEarned(xpEarned);
        attempt.setCategoryName(categoryName);
        attemptRepository.save(attempt);

        LearnerProfile profile = activityService.recordActivity(learnerId, 3, xpEarned);

        return Map.of(
                "score", score,
                "totalQuestions", totalQuestions,
                "xpEarned", xpEarned,
                "totalXp", profile.getTotalXp(),
                "currentStreak", profile.getCurrentStreak(),
                "accuracy", Math.round((score * 100.0) / totalQuestions)
        );
    }
}
