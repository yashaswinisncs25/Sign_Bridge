package com.signbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "learner_profiles")
public class LearnerProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String learnerId = "default";

    private String displayName = "SignBridge Learner";
    private String preferredLanguage = "ISL";
    private String uiLanguage = "en";
    private Integer totalXp = 0;
    private Integer currentStreak = 1;
    private Integer dailyGoalMinutes = 15;
    private Integer todayMinutes = 0;
    private LocalDate lastActiveDate = LocalDate.now();

    public LearnerProfile() {}

    public Long getId() { return id; }
    public String getLearnerId() { return learnerId; }
    public void setLearnerId(String learnerId) { this.learnerId = learnerId; }
    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
    public String getUiLanguage() { return uiLanguage; }
    public void setUiLanguage(String uiLanguage) { this.uiLanguage = uiLanguage; }
    public Integer getTotalXp() { return totalXp; }
    public void setTotalXp(Integer totalXp) { this.totalXp = totalXp; }
    public Integer getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(Integer currentStreak) { this.currentStreak = currentStreak; }
    public Integer getDailyGoalMinutes() { return dailyGoalMinutes; }
    public void setDailyGoalMinutes(Integer dailyGoalMinutes) { this.dailyGoalMinutes = dailyGoalMinutes; }
    public Integer getTodayMinutes() { return todayMinutes; }
    public void setTodayMinutes(Integer todayMinutes) { this.todayMinutes = todayMinutes; }
    public LocalDate getLastActiveDate() { return lastActiveDate; }
    public void setLastActiveDate(LocalDate lastActiveDate) { this.lastActiveDate = lastActiveDate; }
}
