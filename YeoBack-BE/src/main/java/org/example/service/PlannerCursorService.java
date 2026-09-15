package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.entity.PlannerMember;
import org.example.repository.PlannerMemberRepository;

import org.springframework.messaging.simp.SimpMessagingTemplate;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;


@Service
@RequiredArgsConstructor
public class PlannerCursorService {

    private final PlannerMemberRepository plannerMemberRepository;

    private final SimpMessagingTemplate messagingTemplate;


    // =========================================================================
    // Cursor 이동
    // =========================================================================

    @Transactional(readOnly = true)
    public void moveCursor(
            Long plannerId,
            String email,
            CursorRequest request
    ) {

        // ---------------------------------------------------------------------
        // 기본 값 검증
        // ---------------------------------------------------------------------

        if (plannerId == null) {
            return;
        }


        if (
                email == null ||
                        email.isBlank()
        ) {
            return;
        }


        if (request == null) {
            return;
        }


        if (
                request.clientId() == null ||
                        request.clientId().isBlank()
        ) {
            return;
        }


        // ---------------------------------------------------------------------
        // 실제 해당 Planner의 멤버인지 확인
        // ---------------------------------------------------------------------

        PlannerMember member =
                plannerMemberRepository
                        .findByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                email
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "해당 플래너의 멤버가 아닙니다."
                                        )
                        );


        // ---------------------------------------------------------------------
        // Cursor 좌표 보정
        //
        // 프론트에서는 화면 전체 크기를 기준으로
        // 0 ~ 1 사이의 값을 전송한다.
        // ---------------------------------------------------------------------

        double x =
                Math.max(
                        0,
                        Math.min(
                                1,
                                request.x()
                        )
                );


        double y =
                Math.max(
                        0,
                        Math.min(
                                1,
                                request.y()
                        )
                );


        // ---------------------------------------------------------------------
        // Broadcast 데이터
        //
        // clientId:
        // 브라우저 탭마다 생성되는 임시 ID.
        //
        // 자기 자신이 보낸 Cursor인지 프론트에서 판별하기 위해 사용한다.
        //
        // nickname:
        // 프론트가 보내는 값을 신뢰하지 않고
        // 실제 User DB의 nickname을 사용한다.
        // ---------------------------------------------------------------------

        CursorResponse response =
                new CursorResponse(
                        request.clientId(),
                        member.getUser().getUserId(),
                        member.getUser().getNickname(),
                        x,
                        y,
                        request.route()
                );


        // ---------------------------------------------------------------------
        // 같은 Planner에 Cursor Broadcast
        // ---------------------------------------------------------------------

        messagingTemplate.convertAndSend(
                "/topic/planners/"
                        + plannerId
                        + "/cursor",
                response
        );
    }


    // =========================================================================
    // Client -> Server
    // =========================================================================

    public record CursorRequest(
            String clientId,
            double x,
            double y,
            String route
    ) {
    }


    // =========================================================================
    // Server -> Client
    // =========================================================================

    public record CursorResponse(
            String clientId,
            Long userId,
            String nickname,
            double x,
            double y,
            String route
    ) {
    }
}