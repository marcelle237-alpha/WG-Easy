package de.wgeasy.api;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Limits repeated bad passwords per normalized email and client address. */
@Service
public class LoginAttemptService {
    private static final int MAX_FAILURES = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    private final ConcurrentHashMap<String, AttemptWindow> attempts = new ConcurrentHashMap<>();
    private final AtomicLong calls = new AtomicLong();

    public void checkAllowed(String email, String clientAddress) {
        String key = key(email, clientAddress);
        Instant now = Instant.now();
        AttemptWindow current = attempts.get(key);
        if (current == null) return;

        if (current.lockedUntil() != null && now.isBefore(current.lockedUntil())) {
            throw tooManyAttempts();
        }
        if (current.lockedUntil() != null || !now.isBefore(current.windowStartedAt().plus(WINDOW))) {
            attempts.remove(key, current);
        }
    }

    public void recordFailure(String email, String clientAddress) {
        String key = key(email, clientAddress);
        Instant now = Instant.now();
        attempts.compute(key, (ignored, current) -> {
            if (current == null || current.lockedUntil() != null
                    || !now.isBefore(current.windowStartedAt().plus(WINDOW))) {
                return new AttemptWindow(1, now, null);
            }

            int failures = current.failures() + 1;
            Instant lockedUntil = failures >= MAX_FAILURES ? now.plus(LOCK_DURATION) : null;
            return new AttemptWindow(failures, current.windowStartedAt(), lockedUntil);
        });

        if (calls.incrementAndGet() % 256 == 0) removeExpiredEntries(now);
    }

    public void recordSuccess(String email, String clientAddress) {
        attempts.remove(key(email, clientAddress));
    }

    private void removeExpiredEntries(Instant now) {
        attempts.entrySet().removeIf(entry -> {
            AttemptWindow attempt = entry.getValue();
            Instant expiry = attempt.lockedUntil() == null
                    ? attempt.windowStartedAt().plus(WINDOW)
                    : attempt.lockedUntil();
            return !now.isBefore(expiry);
        });
    }

    private String key(String email, String clientAddress) {
        return email.trim().toLowerCase(Locale.ROOT) + "|" + clientAddress;
    }

    private ResponseStatusException tooManyAttempts() {
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "Zu viele fehlgeschlagene Anmeldeversuche. Bitte warte 15 Minuten.");
    }

    private record AttemptWindow(int failures, Instant windowStartedAt, Instant lockedUntil) {}
}
