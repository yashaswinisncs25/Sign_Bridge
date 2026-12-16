
package com.signbridge.controller;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Set;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.Lesson;
import com.signbridge.entity.UserProgress;
import com.signbridge.exception.ResourceNotFoundException;
import com.signbridge.repository.LearnerProfileRepository;
import com.signbridge.repository.LessonRepository;
import com.signbridge.repository.UserAccountRepository;
import com.signbridge.repository.UserProgressRepository;
import com.signbridge.service.ProfileActivityService;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private static final Set<String> VALID_UI_LANGS =
            Set.of("en", "hi", "kn", "ta", "te");

    private final UserProgressRepository progressRepository;
    private final LearnerProfileRepository profileRepository;
    private final LessonRepository lessonRepository;
    private final UserAccountRepository userAccountRepository;
    private final ProfileActivityService activityService;

    public ProgressController(
            UserProgressRepository progressRepository,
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

    // Get learner ID
    private String getLearnerId(Map<String, Object> body) {

        Object id = body.get("learnerId");

        if (id == null || String.valueOf(id).isBlank()) {
            return "default";
        }

        return String.valueOf(id);
    }

    // Get lesson ID
    private Long parseLessonId(Map<String, Object> body) {

        Object raw = body.get("lessonId");

        if (raw == null) {
            throw new IllegalArgumentException(
                    "lessonId is required.");
        }

        try {
            return Long.valueOf(String.valueOf(raw));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(
                    "Invalid lessonId.");
        }
    }

    // Get or create learner progress
    private UserProgress getOrCreateProgress(
            String learnerId, Long lessonId) {

        return progressRepository
                .findByLearnerIdAndLessonId(learnerId, lessonId)
                .orElseGet(() -> {

                    UserProgress progress = new UserProgress();

                    progress.setLearnerId(learnerId);
                    progress.setLessonId(lessonId);
                    progress.setPracticeCount(0);
                    progress.setMasteryScore(0);
                    progress.setCompleted(false);
                    progress.setBookmarked(false);

                    return progress;
                });
    }

    // Complete lesson
    @PostMapping("/complete")
    public Map<String, Object> complete(
            @RequestBody Map<String, Object> body) {

        String learnerId = getLearnerId(body);
        Long lessonId = parseLessonId(body);

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Lesson not found: " + lessonId));

        UserProgress progress =
                getOrCreateProgress(learnerId, lessonId);

        boolean newlyCompleted = !progress.isCompleted();

        Integer practiceCount = progress.getPracticeCount();
        int count = practiceCount == null ? 0 : practiceCount;

        progress.setCompleted(true);
        progress.setPracticeCount(count + 1);
        progress.setMasteryScore(100);
        progress.setLastPracticedAt(LocalDateTime.now());

        progressRepository.save(progress);

        Integer reward = lesson.getXpReward();

        int xpEarned = newlyCompleted
                ? (reward == null ? 25 : reward)
                : 10;

        Integer estimatedMinutes = lesson.getEstimatedMinutes();

        int minutes = estimatedMinutes == null
                ? 5 : estimatedMinutes;

        LearnerProfile profile =
                activityService.recordActivity(
                        learnerId, minutes, xpEarned);

        return Map.of(
                "completed", true,
                "newlyCompleted", newlyCompleted,
                "xpEarned", xpEarned,
                "totalXp", profile.getTotalXp(),
                "currentStreak", profile.getCurrentStreak(),
                "todayMinutes", profile.getTodayMinutes()
        );
    }

    // Toggle bookmark
    @PostMapping("/bookmark")
    public Map<String, Object> toggleBookmark(
            @RequestBody Map<String, Object> body) {

        String learnerId = getLearnerId(body);
        Long lessonId = parseLessonId(body);

        if (!lessonRepository.existsById(lessonId)) {
            throw new ResourceNotFoundException(
                    "Lesson not found: " + lessonId);
        }

        UserProgress progress =
                getOrCreateProgress(learnerId, lessonId);

        progress.setBookmarked(!progress.isBookmarked());

        progressRepository.save(progress);

        return Map.of(
                "lessonId", lessonId,
                "bookmarked", progress.isBookmarked()
        );
    }

    // Record practice
    @PostMapping("/practice")
    public Map<String, Object> logPractice(
            @RequestBody Map<String, Object> body) {

        String learnerId = getLearnerId(body);
        Long lessonId = parseLessonId(body);

        if (!lessonRepository.existsById(lessonId)) {
            throw new ResourceNotFoundException(
                    "Lesson not found: " + lessonId);
        }

        int minutes = 2;
        int bonusXp = 15;

        try {
            if (body.containsKey("minutes")) {
                minutes = Math.max(1,
                        Integer.parseInt(
                                String.valueOf(body.get("minutes"))));
            }

            if (body.containsKey("xp")) {
                bonusXp = Math.max(5,
                        Integer.parseInt(
                                String.valueOf(body.get("xp"))));
            }

        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(
                    "Invalid minutes or XP value.");
        }

        UserProgress progress =
                getOrCreateProgress(learnerId, lessonId);

        Integer practiceCount = progress.getPracticeCount();
        int count = practiceCount == null ? 0 : practiceCount;

        Integer masteryScore = progress.getMasteryScore();
        int mastery = masteryScore == null ? 0 : masteryScore;

        progress.setPracticeCount(count + 1);

        progress.setMasteryScore(
                Math.min(100, mastery + 25));

        progress.setLastPracticedAt(LocalDateTime.now());

        progressRepository.save(progress);

        LearnerProfile profile =
                activityService.recordActivity(
                        learnerId, minutes, bonusXp);

        return Map.of(
                "xpEarned", bonusXp,
                "totalXp", profile.getTotalXp(),
                "practiceCount", progress.getPracticeCount(),
                "masteryScore", progress.getMasteryScore(),
                "todayMinutes", profile.getTodayMinutes()
        );
    }

    // Update learner profile
    @PostMapping("/profile")
    public LearnerProfile updateProfile(
            @RequestBody Map<String, Object> body) {

        String learnerId = getLearnerId(body);

        LearnerProfile profile =
                activityService.getOrCreateProfile(learnerId);

        if (body.containsKey("displayName")
                && body.get("displayName") != null) {

            String name =
                    String.valueOf(body.get("displayName")).trim();

            if (!name.isEmpty()) {
                profile.setDisplayName(name);
            }
        }

        if (body.containsKey("preferredLanguage")
                && body.get("preferredLanguage") != null) {

            profile.setPreferredLanguage(
                    String.valueOf(body.get("preferredLanguage")));
        }

        if (body.containsKey("uiLanguage")
                && body.get("uiLanguage") != null) {

            String uiLang =
                    String.valueOf(body.get("uiLanguage"))
                            .toLowerCase();

            if (VALID_UI_LANGS.contains(uiLang)) {
                profile.setUiLanguage(uiLang);
            }
        }

        if (body.containsKey("dailyGoalMinutes")
                && body.get("dailyGoalMinutes") != null) {

            try {
                int mins = Integer.parseInt(
                        String.valueOf(
                                body.get("dailyGoalMinutes")));

                profile.setDailyGoalMinutes(
                        Math.max(5, Math.min(180, mins)));

            } catch (NumberFormatException e) {
                throw new IllegalArgumentException(
                        "Invalid dailyGoalMinutes.");
            }
        }

        LearnerProfile saved =
                profileRepository.save(profile);

        userAccountRepository.findByLearnerId(learnerId)
                .ifPresent(user -> {

                    user.setDisplayName(saved.getDisplayName());
                    user.setPreferredLanguage(
                            saved.getPreferredLanguage());
                    user.setUiLanguage(saved.getUiLanguage());

                    userAccountRepository.save(user);
                });

        return saved;
    }
}
