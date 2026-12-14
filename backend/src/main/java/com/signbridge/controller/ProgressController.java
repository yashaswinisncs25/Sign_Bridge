package com.signbridge.controller;

import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.Lesson;
import com.signbridge.entity.UserProgress;
import com.signbridge.repository.LearnerProfileRepository;
import com.signbridge.repository.LessonRepository;
import com.signbridge.repository.UserProgressRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {
    private final UserProgressRepository progressRepository;
    private final LearnerProfileRepository profileRepository;
    private final LessonRepository lessonRepository;

    public ProgressController(UserProgressRepository progressRepository,
                              LearnerProfileRepository profileRepository,
                              LessonRepository lessonRepository) {
        this.progressRepository = progressRepository;
        this.profileRepository = profileRepository;
        this.lessonRepository = lessonRepository;
    }

    private LearnerProfile getOrCreateProfile(String learnerId) {
        return profileRepository.findByLearnerId(learnerId).orElseGet(() -> {
            LearnerProfile p = new LearnerProfile();
            p.setLearnerId(learnerId);
            return profileRepository.save(p);
        });
    }

    private UserProgress getOrCreateProgress(String learnerId, Long lessonId) {
        return progressRepository.findByLearnerIdAndLessonId(learnerId, lessonId).orElseGet(() -> {
            UserProgress up = new UserProgress();
            up.setLearnerId(learnerId);
            up.setLessonId(lessonId);
            return up;
        });
    }

    private void updateStreakAndActivity(LearnerProfile profile, int addMinutes, int addXp) {
        LocalDate today = LocalDate.now();
        if (profile.getLastActiveDate() == null) {
            profile.setCurrentStreak(1);
            profile.setTodayMinutes(addMinutes);
        } else if (profile.getLastActiveDate().isBefore(today)) {
            if (profile.getLastActiveDate().plusDays(1).equals(today)) {
                profile.setCurrentStreak(profile.getCurrentStreak() + 1);
            } else {
                profile.setCurrentStreak(1);
            }
            profile.setTodayMinutes(addMinutes);
        } else {
            profile.setTodayMinutes(profile.getTodayMinutes() + addMinutes);
        }
        profile.setLastActiveDate(today);
        profile.setTotalXp(profile.getTotalXp() + addXp);
        profileRepository.save(profile);
    }

    @PostMapping("/complete")
    public Map<String, Object> complete(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        Long lessonId = Long.valueOf(String.valueOf(body.get("lessonId")));
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new IllegalArgumentException("Lesson not found: " + lessonId));

        UserProgress progress = getOrCreateProgress(learnerId, lessonId);
        boolean newlyCompleted = !progress.isCompleted();
        progress.setCompleted(true);
        progress.setPracticeCount(progress.getPracticeCount() + 1);
        progress.setMasteryScore(100);
        progress.setLastPracticedAt(LocalDateTime.now());
        progressRepository.save(progress);

        LearnerProfile profile = getOrCreateProfile(learnerId);
        int xpEarned = newlyCompleted ? (lesson.getXpReward() != null ? lesson.getXpReward() : 25) : 10;
        int minutes = lesson.getEstimatedMinutes() != null ? lesson.getEstimatedMinutes() : 5;
        updateStreakAndActivity(profile, minutes, xpEarned);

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
        Long lessonId = Long.valueOf(String.valueOf(body.get("lessonId")));
        UserProgress progress = getOrCreateProgress(learnerId, lessonId);
        progress.setBookmarked(!progress.isBookmarked());
        progressRepository.save(progress);
        return Map.of("lessonId", lessonId, "bookmarked", progress.isBookmarked());
    }

    @PostMapping("/practice")
    public Map<String, Object> logPractice(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        Long lessonId = Long.valueOf(String.valueOf(body.get("lessonId")));
        int minutes = Integer.parseInt(String.valueOf(body.getOrDefault("minutes", 2)));

        UserProgress progress = getOrCreateProgress(learnerId, lessonId);
        progress.setPracticeCount(progress.getPracticeCount() + 1);
        progress.setMasteryScore(Math.min(100, progress.getMasteryScore() + 25));
        progress.setLastPracticedAt(LocalDateTime.now());
        progressRepository.save(progress);

        LearnerProfile profile = getOrCreateProfile(learnerId);
        int xpEarned = 15;
        updateStreakAndActivity(profile, minutes, xpEarned);

        return Map.of(
                "xpEarned", xpEarned,
                "totalXp", profile.getTotalXp(),
                "practiceCount", progress.getPracticeCount(),
                "masteryScore", progress.getMasteryScore(),
                "todayMinutes", profile.getTodayMinutes()
        );
    }

    @PostMapping("/profile")
    public LearnerProfile updateProfile(@RequestBody Map<String, Object> body) {
        String learnerId = String.valueOf(body.getOrDefault("learnerId", "default"));
        LearnerProfile profile = getOrCreateProfile(learnerId);
        if (body.containsKey("displayName")) profile.setDisplayName(String.valueOf(body.get("displayName")));
        if (body.containsKey("preferredLanguage")) profile.setPreferredLanguage(String.valueOf(body.get("preferredLanguage")));
        if (body.containsKey("dailyGoalMinutes")) {
            profile.setDailyGoalMinutes(Integer.parseInt(String.valueOf(body.get("dailyGoalMinutes"))));
        }
        return profileRepository.save(profile);
    }
}
