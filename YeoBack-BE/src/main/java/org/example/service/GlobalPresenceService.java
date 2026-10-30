package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.entity.User;
import org.example.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class GlobalPresenceService {
    private final UserRepository userRepository;
    private final Map<String, Long> sessionUsers = new ConcurrentHashMap<>();
    private final Map<Long, Set<String>> userSessions = new ConcurrentHashMap<>();

    public boolean connect(String sessionId, String email) {
        if (sessionId == null || email == null || email.isBlank()) return false;
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return false;
        Long userId = user.getUserId();
        Long previous = sessionUsers.putIfAbsent(sessionId, userId);
        if (previous != null) return false; // CONNECTED 중복 이벤트 방지
        Set<String> sessions = userSessions.computeIfAbsent(userId, id -> ConcurrentHashMap.newKeySet());
        sessions.add(sessionId);
        return sessions.size() == 1;
    }

    public Long disconnect(String sessionId) {
        if (sessionId == null) return null;
        Long userId = sessionUsers.remove(sessionId);
        if (userId == null) return null;
        Set<String> sessions = userSessions.get(userId);
        if (sessions == null) return userId;
        sessions.remove(sessionId);
        if (!sessions.isEmpty()) return null;
        userSessions.remove(userId, sessions);
        return userId;
    }

    public boolean isOnline(Long userId) {
        Set<String> sessions = userSessions.get(userId);
        return sessions != null && !sessions.isEmpty();
    }
    public int countOnline(Collection<Long> userIds) {
        return (int) userIds.stream().filter(Objects::nonNull).distinct().filter(this::isOnline).count();
    }
}
