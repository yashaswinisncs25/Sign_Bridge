package com.signbridge.controller;

import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.QuizAttempt;
import com.signbridge.entity.QuizQuestion;
import com.signbridge.repository.LearnerProfileRepository;
import com.signbridge.repository.QuizAttemptRepository;
import com.signbridge.repository.QuizQuestionRepository;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {
    private final QuizQuestionRepository questionRepository;
    private final QuizAttemptRepository attemptRepository;
    private final LearnerProfileRepository profileRepository;

    public QuizController(QuizQuestionRepository questionRepository,
                          QuizAttemptRepository attemptRepository,
                          LearnerProfileRepository profileRepository) {
        this.questionRepository = questionRepository;
        this.attemptRepository = attemptRepository;
        this.profileRepository = profileRepository;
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
        int score = Integer.parseInt(String.valueOf(body.getOrDefault("score", 0)));
        int totalQuestions = Integer.parseInt(String.valueOf(body.getOrDefault("totalQuestions", 1)));
        String categoryName = String.valueOf(body.getOrDefault("categoryName", "Mixed Challenge"));

        int xpEarned = score * 20 + (score == totalQuestions && totalQuestions > 0 ? 30 : 0);

        QuizAttempt attempt = new QuizAttempt();
        attempt.setLearnerId(learnerId);
        attempt.setScore(score);
        attempt.setTotalQuestions(totalQuestions);
        attempt.setXpEarned(xpEarned);
        attempt.setCategoryName(categoryName);
        attemptRepository.save(attempt);

        LearnerProfile profile = profileRepository.findByLearnerId(learnerId).orElseGet(() -> {
            LearnerProfile p = new LearnerProfile();
            p.setLearnerId(learnerId);
            return p;
        });
        profile.setTotalXp(profile.getTotalXp() + xpEarned);
        profile.setTodayMinutes(profile.getTodayMinutes() + 3);
        profileRepository.save(profile);

        return Map.of(
                "score", score,
                "totalQuestions", totalQuestions,
                "xpEarned", xpEarned,
                "totalXp", profile.getTotalXp(),
                "accuracy", totalQuestions > 0 ? Math.round((score * 100.0) / totalQuestions) : 0
        );
    }
}
