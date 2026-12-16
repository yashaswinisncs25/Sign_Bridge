package com.signbridge.controller;

import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.Lesson;
import com.signbridge.entity.UserProgress;
import com.signbridge.exception.ResourceNotFoundException;
import com.signbridge.repository.LearnerProfileRepository;
import com.signbridge.repository.LessonRepository;
import com.signbridge.repository.UserAccountRepository;
import com.signbridge.repository.UserProgressRepository;
import com.signbridge.service.ProfileActivityService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {
    private static final Set<String> VALID_UI_LANGS = Set.of("en", "hi", "kn", "ta", "te");

    private final UserProgressRepository progressRepository;
    private final LearnerProfileRepository profileRepository;
    private final LessonRepository lessonRepository;
    private final UserAccountRepository userAccountRepository;
    private final ProfileActivityService activityService;

    public ProgressController(UserProgressRepository progressRepository,
                              LearnerProfileRepository profileRepository,
                              LessonRepository lessonRepository,
                              UserAccountRepository userAccountRepository,
                              ProfileActivityService activityService) {
        this.progressRepository = progressRepository;
        this.profileRepository = profileRepository;
        this.lessonRepository = lessonRepository;
        this.userAccountRepository = userAccountRepository;
        this.activityService = activityService;
    }

    private UserProgress getOrCreateProgress(String learnerId, Long lessonId) {
        return progressRepository.findByLearnerIdAndLessonId(learnerId, lessonId).orElseGet(() -> {
            UserProgress up = new UserProgress();
            up.setLearnerId(learnerId);
            up.setLessonId(lessonId);
            return up;
        });
    }

    private Long parseLessonId(Map<String, Object> body) {
        Object raw = body.get("lessonId");
        if (raw == null) {
            throw new IllegalArgumentException("lessonId is required.");
        }
        return Long.valueOf(String.valueOf(raw));
    }

    @PostMapping("/complete")
    public Map<String, Object> complete(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        Long lessonId = parseLessonId(body);
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found: " + lessonId));

        UserProgress progress = getOrCreateProgress(learnerId, lessonId);
        boolean newlyCompleted = !progress.isCompleted();
        progress.setCompleted(true);
        progress.setPracticeCount(progress.getPracticeCount() + 1);
        progress.setMasteryScore(100);
        progress.setLastPracticedAt(LocalDateTime.now());
        progressRepository.save(progress);

        int xpEarned = newlyCompleted ? (lesson.getXpReward() != null ? lesson.getXpReward() : 25) : 10;
        int minutes = lesson.getEstimatedMinutes() != null ? lesson.getEstimatedMinutes() : 5;
        LearnerProfile profile = activityService.recordActivity(learnerId, minutes, xpEarned);

        return Map.of(
                "completed", true,
                "newlyCompleted", newlyCompleted,
                "xpEarned", xpEarned,
                "totalXp", profile.getTotalXp(),
                "currentStreak", profile.getCurrentStreak(),
                "todayMinutes", profile.getTodayMinutes()
        );
    }

    @PostMapping("/bookmark")
    public Map<String, Object> toggleBookmark(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        Long lessonId = parseLessonId(body);
        if (!lessonRepository.existsById(lessonId)) {
            throw new ResourceNotFoundException("Lesson not found: " + lessonId);
        }
        UserProgress progress = getOrCreateProgress(learnerId, lessonId);
        progress.setBookmarked(!progress.isBookmarked());
        progressRepository.save(progress);
        return Map.of("lessonId", lessonId, "bookmarked", progress.isBookmarked());
    }

    @PostMapping("/practice")
    public Map<String, Object> logPractice(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        Long lessonId = parseLessonId(body);
        if (!lessonRepository.existsById(lessonId)) {
            throw new ResourceNotFoundException("Lesson not found: " + lessonId);
        }
        int minutes = Math.max(1, Integer.parseInt(String.valueOf(body.getOrDefault("minutes", 2))));
        int bonusXp = body.containsKey("xp") ? Math.max(5, Integer.parseInt(String.valueOf(body.get("xp")))) : 15;

        UserProgress progress = getOrCreateProgress(learnerId, lessonId);
        progress.setPracticeCount(progress.getPracticeCount() + 1);
        progress.setMasteryScore(Math.min(100, progress.getMasteryScore() + 25));
        progress.setLastPracticedAt(LocalDateTime.now());
        progressRepository.save(progress);

        LearnerProfile profile = activityService.recordActivity(learnerId, minutes, bonusXp);

        return Map.of(
                "xpEarned", bonusXp,
                "totalXp", profile.getTotalXp(),
                "practiceCount", progress.getPracticeCount(),
                "masteryScore", progress.getMasteryScore(),
                "todayMinutes", profile.getTodayMinutes()
        );
    }

    @PostMapping("/profile")
    public LearnerProfile updateProfile(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        LearnerProfile profile = activityService.getOrCreateProfile(learnerId);
        if (body.containsKey("displayName")) {
            String name = String.valueOf(body.get("displayName")).trim();
            if (!name.isEmpty()) profile.setDisplayName(name);
        }
        if (body.containsKey("preferredLanguage")) {
            profile.setPreferredLanguage(String.valueOf(body.get("preferredLanguage")));
        }
        if (body.containsKey("uiLanguage")) {
            String uiLang = String.valueOf(body.get("uiLanguage")).toLowerCase();
            if (VALID_UI_LANGS.contains(uiLang)) profile.setUiLanguage(uiLang);
        }
        if (body.containsKey("dailyGoalMinutes")) {
            int mins = Integer.parseInt(String.valueOf(body.get("dailyGoalMinutes")));
            profile.setDailyGoalMinutes(Math.max(5, Math.min(180, mins)));
        }
        LearnerProfile saved = profileRepository.save(profile);

        userAccountRepository.findByLearnerId(learnerId).ifPresent(user -> {
            user.setDisplayName(saved.getDisplayName());
            user.setPreferredLanguage(saved.getPreferredLanguage());
            user.setUiLanguage(saved.getUiLanguage());
            userAccountRepository.save(user);
        });

        return saved;
    }
}
