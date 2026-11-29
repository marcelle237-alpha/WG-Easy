package de.wgeasy.api;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Slows invite-code guessing separately for an account and a client IP. */
@Service
public class InviteAttemptService {
    private static final int MAX_ACCOUNT_FAILURES = 5;
    private static final int MAX_IP_FAILURES = 20;
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    private final ConcurrentHashMap<Long, AttemptWindow> accountAttempts = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, AttemptWindow> ipAttempts = new ConcurrentHashMap<>();
    private final AtomicLong calls = new AtomicLong();

    public void checkAllowed(Long accountId, String clientAddress) {
        Instant now = Instant.now();
        checkAllowed(accountAttempts, accountId, now);
        checkAllowed(ipAttempts, clientAddress, now);
    }

    public void recordFailure(Long accountId, String clientAddress) {
        Instant now = Instant.now();
        recordFailure(accountAttempts, accountId, MAX_ACCOUNT_FAILURES, now);
        recordFailure(ipAttempts, clientAddress, MAX_IP_FAILURES, now);
        if (calls.incrementAndGet() % 256 == 0) {
            removeExpiredEntries(accountAttempts, now);
            removeExpiredEntries(ipAttempts, now);
        }
    }

    /** A successful join clears that account's accumulated failures. */
    public void recordSuccess(Long accountId) {
        accountAttempts.remove(accountId);
    }

    private <K> void checkAllowed(ConcurrentHashMap<K, AttemptWindow> counters, K key, Instant now) {
        AttemptWindow current = counters.get(key);
        if (current == null) return;
        if (current.lockedUntil() != null && now.isBefore(current.lockedUntil())) {
            throw temporarilyBlocked();
        }
        if (isExpired(current, now)) counters.remove(key, current);
    }

    private <K> void recordFailure(ConcurrentHashMap<K, AttemptWindow> counters, K key,
                                   int limit, Instant now) {
        counters.compute(key, (ignored, current) -> {
            if (current != null && current.lockedUntil() != null && now.isBefore(current.lockedUntil())) {
                return current;
            }
            if (current == null || isExpired(current, now)) return new AttemptWindow(1, now, null);

            int failures = current.failures() + 1;
            Instant lockedUntil = failures >= limit ? now.plus(LOCK_DURATION) : null;
            return new AttemptWindow(failures, current.windowStartedAt(), lockedUntil);
        });
    }

    private <K> void removeExpiredEntries(ConcurrentHashMap<K, AttemptWindow> counters, Instant now) {
        counters.entrySet().removeIf(entry -> isExpired(entry.getValue(), now));
    }

    private boolean isExpired(AttemptWindow attempt, Instant now) {
        Instant expiry = attempt.lockedUntil() == null
                ? attempt.windowStartedAt().plus(WINDOW)
                : attempt.lockedUntil();
        return !now.isBefore(expiry);
    }

    private ResponseStatusException temporarilyBlocked() {
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "Trop de tentatives avec des codes invalides. Réessayez dans 15 minutes.");
    }

    private record AttemptWindow(int failures, Instant windowStartedAt, Instant lockedUntil) {}
}
