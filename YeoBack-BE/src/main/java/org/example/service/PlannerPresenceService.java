package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.PlannerPresenceDto;

import org.example.entity.Planner;
import org.example.entity.PlannerMember;

import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;

import org.springframework.messaging.simp.SimpMessagingTemplate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 기존 플래너 화면의 접속자 프로필 표시 전용.
 * 채팅의 전역 온라인 상태와 분리합니다.
 */
@Service
@RequiredArgsConstructor
public class PlannerPresenceService {

    private final PlannerMemberRepository plannerMemberRepository;

    private final PlannerRepository plannerRepository;

    private final SimpMessagingTemplate messagingTemplate;

    // plannerId -> sessionId -> 접속 사용자
    private final Map<Long, Map<String, PresenceUser>> plannerSessions =
            new ConcurrentHashMap<>();


    // =========================================================
    // 플래너 입장
    //
    // 플래너 소유자 또는 참여 멤버만 입장 가능
    // =========================================================

    @Transactional(readOnly = true)
    public void join(Long plannerId, String email, String sessionId) {

        // -----------------------------------------------------
        // 입장 정보 검증
        // -----------------------------------------------------

        if (plannerId == null
                || email == null
                || email.isBlank()
                || sessionId == null
                || sessionId.isBlank()) {

            throw new IllegalArgumentException(
                    "플래너 입장 정보가 올바르지 않습니다."
            );
        }


        // -----------------------------------------------------
        // 플래너 조회
        // -----------------------------------------------------

        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "존재하지 않는 플래너입니다."
                        )
                );


        // -----------------------------------------------------
        // 플래너 소유자 여부 확인
        // -----------------------------------------------------

        boolean isOwner =
                planner.getOwner() != null
                        && email.equals(planner.getOwner().getEmail());


        // -----------------------------------------------------
        // 플래너 멤버 조회
        // -----------------------------------------------------

        PlannerMember member = plannerMemberRepository
                .findByPlanner_PlannerIdAndUser_Email(plannerId, email)
                .orElse(null);


        // -----------------------------------------------------
        // 접근 권한 확인
        //
        // 소유자 또는 멤버 중 하나에 해당해야 함
        // -----------------------------------------------------

        if (!isOwner && member == null) {

            throw new IllegalArgumentException(
                    "해당 플래너에 접근할 권한이 없습니다."
            );
        }


        // -----------------------------------------------------
        // Presence 사용자 정보 생성
        //
        // 1. 멤버 테이블에 등록된 사용자
        // 2. 멤버 테이블에 없는 플래너 소유자
        // -----------------------------------------------------

        PresenceUser user;

        if (member != null) {

            user = new PresenceUser(
                    member.getUser().getUserId(),
                    member.getUser().getNickname(),
                    member.getUser().getProfileImage()
            );

        } else {

            user = new PresenceUser(
                    planner.getOwner().getUserId(),
                    planner.getOwner().getNickname(),
                    planner.getOwner().getProfileImage()
            );
        }


        // -----------------------------------------------------
        // Presence 등록
        //
        // 동일 사용자의 여러 탭 접속을 지원하기 위해
        // sessionId 기준으로 관리
        // -----------------------------------------------------

        plannerSessions
                .computeIfAbsent(
                        plannerId,
                        id -> new ConcurrentHashMap<>()
                )
                .put(sessionId, user);


        // -----------------------------------------------------
        // 현재 접속자 목록 브로드캐스트
        // -----------------------------------------------------

        broadcast(plannerId);
    }


    // =========================================================
    // 플래너 나가기
    // =========================================================

    public void leave(Long plannerId, String sessionId) {

        if (plannerId == null || sessionId == null) {
            return;
        }

        Map<String, PresenceUser> sessions =
                plannerSessions.get(plannerId);

        if (sessions == null) {
            return;
        }

        if (sessions.remove(sessionId) == null) {
            return;
        }

        if (sessions.isEmpty()) {
            plannerSessions.remove(plannerId, sessions);
        }

        broadcast(plannerId);
    }


    // =========================================================
    // WebSocket 연결 종료
    //
    // 해당 sessionId가 참여 중인 모든 플래너에서 제거
    // =========================================================

    public void disconnect(String sessionId) {

        if (sessionId == null || sessionId.isBlank()) {
            return;
        }

        List<Long> changed = new ArrayList<>();

        for (Map.Entry<Long, Map<String, PresenceUser>> entry
                : plannerSessions.entrySet()) {

            Map<String, PresenceUser> sessions =
                    entry.getValue();

            if (sessions.remove(sessionId) != null) {
                changed.add(entry.getKey());
            }

            if (sessions.isEmpty()) {
                plannerSessions.remove(
                        entry.getKey(),
                        sessions
                );
            }
        }

        changed.forEach(this::broadcast);
    }


    // =========================================================
    // 플래너 접속자 목록 브로드캐스트
    // =========================================================

    public void broadcast(Long plannerId) {

        messagingTemplate.convertAndSend(
                "/topic/planners/" + plannerId + "/presence",
                getOnlineUsers(plannerId)
        );
    }


    // =========================================================
    // 현재 접속자 목록 조회
    //
    // 동일 사용자가 여러 탭에서 접속한 경우
    // userId 기준으로 중복 제거
    // =========================================================

    private List<PlannerPresenceDto.UserResponse> getOnlineUsers(
            Long plannerId
    ) {

        Map<String, PresenceUser> sessions =
                plannerSessions.get(plannerId);

        if (sessions == null || sessions.isEmpty()) {
            return List.of();
        }


        // -----------------------------------------------------
        // userId 기준 중복 제거
        // -----------------------------------------------------

        Map<Long, PresenceUser> unique =
                new ConcurrentHashMap<>();

        sessions.values().forEach(
                user -> unique.put(
                        user.userId(),
                        user
                )
        );


        // -----------------------------------------------------
        // 사용자 ID 순서로 정렬 후 응답 생성
        // -----------------------------------------------------

        return unique.values()
                .stream()
                .sorted(
                        Comparator.comparing(
                                PresenceUser::userId
                        )
                )
                .map(user ->
                        new PlannerPresenceDto.UserResponse(
                                user.userId(),
                                user.nickname(),
                                user.profileImage()
                        )
                )
                .toList();
    }


    // =========================================================
    // Presence 사용자 정보
    // =========================================================

    private record PresenceUser(
            Long userId,
            String nickname,
            String profileImage
    ) {
    }
}