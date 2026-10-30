package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.entity.ChatRoomType;
import org.example.repository.ChatRoomMemberRepository;
import org.example.repository.ChatRoomRepository;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.LinkedHashSet;
import java.util.Set;

/** 앱 전체 온라인 상태가 바뀌면 관련 채팅방에만 상태를 전송합니다. */
@Service
@RequiredArgsConstructor
public class PresenceBroadcastService {
    private final EntityManager entityManager;
    private final UserRepository userRepository;
    private final ChatRoomRepository roomRepository;
    private final ChatRoomMemberRepository chatMemberRepository;
    private final ChatPresenceService chatPresence;

    @Transactional(readOnly = true)
    public Long userIdByEmail(String email) {
        return userRepository.findByEmail(email).map(u -> u.getUserId()).orElse(null);
    }

    @Transactional(readOnly = true)
    public void changed(Long userId) {
        if (userId == null) return;
        Set<Long> roomIds = new LinkedHashSet<>();
        chatMemberRepository.findByUser_UserId(userId)
                .forEach(member -> roomIds.add(member.getRoom().getRoomId()));

        // 플래너 채팅은 별도 멤버 테이블 대신 플래너 멤버/소유자로 접근을 판단합니다.
        Set<Long> plannerIds = new LinkedHashSet<>();
        plannerIds.addAll(entityManager.createQuery(
                        "select p.plannerId from Planner p where p.owner.userId = :uid", Long.class)
                .setParameter("uid", userId).getResultList());
        plannerIds.addAll(entityManager.createQuery(
                        "select pm.planner.plannerId from PlannerMember pm where pm.user.userId = :uid", Long.class)
                .setParameter("uid", userId).getResultList());
        for (Long plannerId : plannerIds) {
            roomRepository.findByPlanner_PlannerIdAndRoomType(plannerId, ChatRoomType.PLANNER)
                    .ifPresent(room -> roomIds.add(room.getRoomId()));
        }
        roomIds.forEach(chatPresence::broadcast);
    }
}
