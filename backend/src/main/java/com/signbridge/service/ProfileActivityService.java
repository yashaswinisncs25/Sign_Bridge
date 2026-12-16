package com.signbridge.service;

import com.signbridge.entity.LearnerProfile;
import com.signbridge.repository.LearnerProfileRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class ProfileActivityService {
    private final LearnerProfileRepository profileRepository;

    public ProfileActivityService(LearnerProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    public LearnerProfile getOrCreateProfile(String learnerId) {
        String safeId = (learnerId == null || learnerId.isBlank()) ? "default" : learnerId.trim();
        return profileRepository.findByLearnerId(safeId).orElseGet(() -> {
            LearnerProfile p = new LearnerProfile();
            p.setLearnerId(safeId);
            return profileRepository.save(p);
        });
    }

    public LearnerProfile recordActivity(String learnerId, int addMinutes, int addXp) {
        LearnerProfile profile = getOrCreateProfile(learnerId);
        LocalDate today = LocalDate.now();
        int currentStreak = profile.getCurrentStreak() != null ? profile.getCurrentStreak() : 0;
        int currentTodayMin = profile.getTodayMinutes() != null ? profile.getTodayMinutes() : 0;
        int currentXp = profile.getTotalXp() != null ? profile.getTotalXp() : 0;

        if (profile.getLastActiveDate() == null) {
            profile.setCurrentStreak(Math.max(1, currentStreak));
            profile.setTodayMinutes(addMinutes);
        } else if (profile.getLastActiveDate().isBefore(today)) {
            if (profile.getLastActiveDate().plusDays(1).equals(today)) {
                profile.setCurrentStreak(currentStreak + 1);
            } else {
                profile.setCurrentStreak(1);
            }
            profile.setTodayMinutes(addMinutes);
        } else {
            profile.setTodayMinutes(currentTodayMin + addMinutes);
        }

        profile.setLastActiveDate(today);
        profile.setTotalXp(currentXp + Math.max(0, addXp));
        return profileRepository.save(profile);
    }
}
