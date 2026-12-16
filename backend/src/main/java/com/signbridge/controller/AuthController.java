package com.signbridge.controller;

import com.signbridge.entity.AuthToken;
import com.signbridge.entity.LearnerProfile;
import com.signbridge.entity.UserAccount;
import com.signbridge.exception.ConflictException;
import com.signbridge.exception.UnauthorizedException;
import com.signbridge.repository.AuthTokenRepository;
import com.signbridge.repository.LearnerProfileRepository;
import com.signbridge.repository.UserAccountRepository;
import com.signbridge.util.PasswordHashUtil;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final Set<String> VALID_UI_LANGS = Set.of("en", "hi", "kn", "ta", "te");

    private final UserAccountRepository userRepository;
    private final AuthTokenRepository tokenRepository;
    private final LearnerProfileRepository profileRepository;

    public AuthController(UserAccountRepository userRepository,
                          AuthTokenRepository tokenRepository,
                          LearnerProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.profileRepository = profileRepository;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@RequestBody Map<String, Object> body) {
        String displayName = str(body.get("displayName")).trim();
        String email = str(body.get("email")).trim().toLowerCase();
        String password = str(body.get("password"));
        String preferredLanguage = normalizeSignLang(str(body.getOrDefault("preferredLanguage", "ISL")));
        String uiLanguage = normalizeUiLang(str(body.getOrDefault("uiLanguage", "en")));

        if (displayName.length() < 2) {
            throw new IllegalArgumentException("Display name must be at least 2 characters.");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists.");
        }

        String learnerId = "user-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);

        UserAccount user = new UserAccount();
        user.setDisplayName(displayName);
        user.setEmail(email);
        user.setPasswordHash(PasswordHashUtil.hash(password));
        user.setLearnerId(learnerId);
        user.setPreferredLanguage(preferredLanguage);
        user.setUiLanguage(uiLanguage);
        user = userRepository.save(user);

        LearnerProfile profile = new LearnerProfile();
        profile.setLearnerId(learnerId);
        profile.setDisplayName(displayName);
        profile.setPreferredLanguage(preferredLanguage);
        profile.setUiLanguage(uiLanguage);
        profile.setTotalXp(50);
        profile.setCurrentStreak(1);
        profile.setDailyGoalMinutes(15);
        profile.setTodayMinutes(0);
        profileRepository.save(profile);

        String token = issueToken(user.getId());
        return Map.of("token", token, "user", toUserMap(user));
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body) {
        String email = str(body.get("email")).trim().toLowerCase();
        String password = str(body.get("password"));

        if (email.isBlank() || password.isBlank()) {
            throw new IllegalArgumentException("Email and password are required.");
        }

        UserAccount user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));

        if (!PasswordHashUtil.matches(password, user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password.");
        }

        String token = issueToken(user.getId());
        return Map.of("token", token, "user", toUserMap(user));
    }

    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String tokenValue = extractToken(authHeader);
        AuthToken token = tokenRepository.findByToken(tokenValue)
                .filter(t -> t.getExpiresAt() == null || t.getExpiresAt().isAfter(LocalDateTime.now()))
                .orElseThrow(() -> new UnauthorizedException("Session expired or invalid. Please sign in again."));

        UserAccount user = userRepository.findById(token.getUserId())
                .orElseThrow(() -> new UnauthorizedException("Account not found."));

        return Map.of("user", toUserMap(user));
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        String tokenValue = extractTokenNullable(authHeader);
        if (tokenValue != null && !tokenValue.isBlank()) {
            tokenRepository.deleteByToken(tokenValue);
        }
        return Map.of("loggedOut", true);
    }

    private String issueToken(Long userId) {
        AuthToken token = new AuthToken();
        token.setUserId(userId);
        token.setToken(UUID.randomUUID().toString() + "-" + UUID.randomUUID().toString());
        token.setExpiresAt(LocalDateTime.now().plusDays(14));
        tokenRepository.save(token);
        return token.getToken();
    }

    private Map<String, Object> toUserMap(UserAccount user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", user.getId());
        map.put("learnerId", user.getLearnerId());
        map.put("email", user.getEmail());
        map.put("displayName", user.getDisplayName());
        map.put("preferredLanguage", user.getPreferredLanguage());
        map.put("uiLanguage", user.getUiLanguage());
        return map;
    }

    private String extractToken(String authHeader) {
        String token = extractTokenNullable(authHeader);
        if (token == null || token.isBlank()) {
            throw new UnauthorizedException("Authorization token is missing.");
        }
        return token;
    }

    private String extractTokenNullable(String authHeader) {
        if (authHeader == null) return null;
        if (authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7).trim();
        }
        return authHeader.trim();
    }

    private String str(Object val) {
        return val == null ? "" : String.valueOf(val);
    }

    private String normalizeSignLang(String lang) {
        return "ASL".equalsIgnoreCase(lang) ? "ASL" : "ISL";
    }

    private String normalizeUiLang(String lang) {
        String lower = lang.toLowerCase();
        return VALID_UI_LANGS.contains(lower) ? lower : "en";
    }
}
