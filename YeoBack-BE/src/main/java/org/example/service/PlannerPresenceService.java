package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.PlannerPresenceDto;
import org.example.entity.PlannerMember;
import org.example.repository.PlannerMemberRepository;

import org.springframework.messaging.simp.SimpMessagingTemplate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;


@Service
@RequiredArgsConstructor
public class PlannerPresenceService {

    private final PlannerMemberRepository plannerMemberRepository;

    private final SimpMessagingTemplate messagingTemplate;


    // =========================================================
    // 현재 접속자 저장
    //
    // plannerId
    //      -> sessionId
    //              -> 접속 사용자
    // =========================================================

    private final Map<
            Long,
            Map<String, PresenceUser>
            > plannerSessions =
            new ConcurrentHashMap<>();


    // =========================================================
    // 플래너 입장
    // =========================================================

    @Transactional(readOnly = true)
    public void join(
            Long plannerId,
            String email,
            String sessionId
    ) {

        if (plannerId == null) {
            throw new IllegalArgumentException(
                    "plannerId가 필요합니다."
            );
        }

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "인증된 사용자가 아닙니다."
            );
        }

        if (sessionId == null || sessionId.isBlank()) {
            throw new IllegalArgumentException(
                    "WebSocket sessionId가 없습니다."
            );
        }


        // -----------------------------------------------------
        // 실제 플래너 멤버인지 검사
        // -----------------------------------------------------

        PlannerMember member =
                plannerMemberRepository
                        .findByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                email
                        )
                        .orElseThrow(
                                () -> new IllegalArgumentException(
                                        "해당 플래너의 멤버가 아닙니다."
                                )
                        );


        // -----------------------------------------------------
        // User가 LAZY 로딩이므로
        // 트랜잭션 안에서 사용자 정보를 꺼낸다.
        // -----------------------------------------------------

        PresenceUser presenceUser =
                new PresenceUser(
                        member.getUser().getUserId(),
                        member.getUser().getNickname(),
                        member.getUser().getProfileImage()
                );


        // -----------------------------------------------------
        // 해당 plannerId의 session Map 가져오기
        // -----------------------------------------------------

        Map<String, PresenceUser> sessions =
                plannerSessions.computeIfAbsent(
                        plannerId,
                        key -> new ConcurrentHashMap<>()
                );


        // -----------------------------------------------------
        // 현재 WebSocket session 등록
        // -----------------------------------------------------

        sessions.put(
                sessionId,
                presenceUser
        );


        System.out.println(
                "[PlannerPresence] JOIN"
                        + " plannerId=" + plannerId
                        + " email=" + email
                        + " sessionId=" + sessionId
        );


        // -----------------------------------------------------
        // 현재 접속자 목록 전송
        // -----------------------------------------------------

        broadcastPresence(
                plannerId
        );
    }


    // =========================================================
    // 플래너 나가기
    //
    // WebSocket 자체는 유지한다.
    // 해당 plannerId의 presence에서만 제거한다.
    // =========================================================

    public void leave(
            Long plannerId,
            String sessionId
    ) {

        if (plannerId == null) {
            return;
        }

        if (sessionId == null || sessionId.isBlank()) {
            return;
        }


        Map<String, PresenceUser> sessions =
                plannerSessions.get(
                        plannerId
                );


        // 애초에 해당 플래너에 접속 기록이 없는 경우
        if (sessions == null) {
            return;
        }


        // -----------------------------------------------------
        // 현재 session만 해당 플래너에서 제거
        // -----------------------------------------------------

        PresenceUser removed =
                sessions.remove(
                        sessionId
                );


        // 실제로 접속 중이었던 경우에만 broadcast
        if (removed == null) {
            return;
        }


        System.out.println(
                "[PlannerPresence] LEAVE"
                        + " plannerId=" + plannerId
                        + " sessionId=" + sessionId
                        + " userId=" + removed.userId()
        );


        // -----------------------------------------------------
        // 아무도 남지 않았다면 planner Map 제거
        // -----------------------------------------------------

        if (sessions.isEmpty()) {

            plannerSessions.remove(
                    plannerId,
                    sessions
            );
        }


        // -----------------------------------------------------
        // 남아있는 접속자 목록 다시 전송
        // -----------------------------------------------------

        broadcastPresence(
                plannerId
        );
    }


    // =========================================================
    // WebSocket 자체 연결 종료
    //
    // 브라우저 종료 / 로그아웃 / 네트워크 끊김 등에 사용
    // =========================================================

    public void disconnect(
            String sessionId
    ) {

        if (sessionId == null || sessionId.isBlank()) {
            return;
        }


        List<Long> changedPlannerIds =
                new ArrayList<>();


        // -----------------------------------------------------
        // 모든 플래너를 확인해서
        // 해당 WebSocket session을 제거
        // -----------------------------------------------------

        for (
                Map.Entry<
                        Long,
                        Map<String, PresenceUser>
                        > entry
                : plannerSessions.entrySet()
        ) {

            Long plannerId =
                    entry.getKey();

            Map<String, PresenceUser> sessions =
                    entry.getValue();


            PresenceUser removed =
                    sessions.remove(
                            sessionId
                    );


            if (removed != null) {

                changedPlannerIds.add(
                        plannerId
                );


                System.out.println(
                        "[PlannerPresence] DISCONNECT"
                                + " plannerId=" + plannerId
                                + " sessionId=" + sessionId
                                + " userId=" + removed.userId()
                );
            }


            // -------------------------------------------------
            // 해당 플래너에 아무도 남지 않았다면 제거
            // -------------------------------------------------

            if (sessions.isEmpty()) {

                plannerSessions.remove(
                        plannerId,
                        sessions
                );
            }
        }


        // -----------------------------------------------------
        // 변경된 플래너들에 최신 접속자 목록 broadcast
        // -----------------------------------------------------

        for (Long plannerId : changedPlannerIds) {

            broadcastPresence(
                    plannerId
            );
        }
    }


    // =========================================================
    // 현재 접속자 목록 Broadcast
    // =========================================================

    private void broadcastPresence(
            Long plannerId
    ) {

        List<PlannerPresenceDto.UserResponse> users =
                getOnlineUsers(
                        plannerId
                );


        messagingTemplate.convertAndSend(
                "/topic/planners/"
                        + plannerId
                        + "/presence",
                users
        );


        System.out.println(
                "[PlannerPresence] BROADCAST"
                        + " plannerId=" + plannerId
                        + " online=" + users.size()
        );
    }


    // =========================================================
    // 현재 접속자 목록 만들기
    // =========================================================

    private List<PlannerPresenceDto.UserResponse> getOnlineUsers(
            Long plannerId
    ) {

        Map<String, PresenceUser> sessions =
                plannerSessions.get(
                        plannerId
                );


        if (
                sessions == null ||
                        sessions.isEmpty()
        ) {

            return List.of();
        }


        // -----------------------------------------------------
        // 같은 사람이 같은 플래너를 여러 탭에서 열어도
        // 프로필은 한 번만 내려준다.
        // -----------------------------------------------------

        Map<Long, PresenceUser> uniqueUsers =
                new ConcurrentHashMap<>();


        for (
                PresenceUser user
                : sessions.values()
        ) {

            uniqueUsers.put(
                    user.userId(),
                    user
            );
        }


        return uniqueUsers
                .values()
                .stream()
                .sorted(
                        Comparator.comparing(
                                PresenceUser::userId
                        )
                )
                .map(
                        user ->
                                new PlannerPresenceDto.UserResponse(
                                        user.userId(),
                                        user.nickname(),
                                        user.profileImage()
                                )
                )
                .toList();
    }


    // =========================================================
    // 서버 내부에서만 사용하는 접속 사용자 정보
    // =========================================================

    private record PresenceUser(
            Long userId,
            String nickname,
            String profileImage
    ) {
    }
}