package com.oziris.server.auth.service;

import com.oziris.server.exception.custom.TooManyAttemptsException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginAttemptService {

    private record Attempts(int failures, Instant windowStart, Instant blockedUntil) {}

    private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();
    private final int maxFailures;
    private final Duration window;
    private final Duration block;

    public LoginAttemptService(
            @Value("${app.auth.login.max-failures:5}") int maxFailures,
            @Value("${app.auth.login.window-minutes:15}") long windowMinutes,
            @Value("${app.auth.login.block-minutes:15}") long blockMinutes
    ) {
        this.maxFailures = Math.max(1, maxFailures);
        this.window = Duration.ofMinutes(Math.max(1, windowMinutes));
        this.block = Duration.ofMinutes(Math.max(1, blockMinutes));
    }

    public void checkAllowed(String email) {
        Attempts current = attempts.get(key(email));
        Instant now = Instant.now();
        if (current != null && current.blockedUntil() != null && current.blockedUntil().isAfter(now)) {
            throw tooMany(current.blockedUntil(), now);
        }
    }

    public void recordFailure(String email) {
        Instant now = Instant.now();
        Attempts updated = attempts.compute(key(email), (k, current) -> {
            if (current == null || current.windowStart().plus(window).isBefore(now)
                    || (current.blockedUntil() != null && !current.blockedUntil().isAfter(now))) {
                return new Attempts(1, now, maxFailures <= 1 ? now.plus(block) : null);
            }
            int failures = current.failures() + 1;
            return new Attempts(failures, current.windowStart(), failures >= maxFailures ? now.plus(block) : null);
        });
        if (updated.blockedUntil() != null) throw tooMany(updated.blockedUntil(), now);
    }

    public void recordSuccess(String email) {
        attempts.remove(key(email));
    }

    private TooManyAttemptsException tooMany(Instant blockedUntil, Instant now) {
        long seconds = Math.max(1, Duration.between(now, blockedUntil).getSeconds());
        return new TooManyAttemptsException("Too many failed attempts. Please wait " + seconds + " seconds before trying again");
    }

    private String key(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
