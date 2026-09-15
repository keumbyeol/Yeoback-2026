package org.example.controller;

import lombok.RequiredArgsConstructor;

import org.example.service.PlannerCursorService;
import org.example.service.PlannerPresenceService;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;

import org.springframework.stereotype.Controller;

import java.security.Principal;


@Controller
@RequiredArgsConstructor
public class PlannerSocketController {

    private final PlannerPresenceService plannerPresenceService;

    private final PlannerCursorService plannerCursorService;


    // =========================================================
    // 플래너 입장
    //
    // 클라이언트:
    // SEND /app/planners/{plannerId}/join
    // =========================================================

    @MessageMapping("/planners/{plannerId}/join")
    public void joinPlanner(
            @DestinationVariable Long plannerId,
            Principal principal,
            StompHeaderAccessor accessor
    ) {

        // -----------------------------------------------------
        // WebSocket 인증 확인
        // -----------------------------------------------------

        if (principal == null) {
            throw new IllegalArgumentException(
                    "인증된 WebSocket 사용자가 아닙니다."
            );
        }


        // -----------------------------------------------------
        // 현재 WebSocket sessionId
        //
        // Presence에서는 같은 사용자가 여러 탭에서 접속할 수도 있으므로
        // sessionId를 기준으로 입장 상태를 관리한다.
        // -----------------------------------------------------

        String sessionId =
                accessor.getSessionId();


        if (sessionId == null) {
            throw new IllegalArgumentException(
                    "WebSocket sessionId를 찾을 수 없습니다."
            );
        }


        String email =
                principal.getName();


        // -----------------------------------------------------
        // Presence 등록
        // -----------------------------------------------------

        plannerPresenceService.join(
                plannerId,
                email,
                sessionId
        );
    }


    // =========================================================
    // 플래너 나가기
    //
    // 클라이언트:
    // SEND /app/planners/{plannerId}/leave
    // =========================================================

    @MessageMapping("/planners/{plannerId}/leave")
    public void leavePlanner(
            @DestinationVariable Long plannerId,
            Principal principal,
            StompHeaderAccessor accessor
    ) {

        // -----------------------------------------------------
        // WebSocket 인증 확인
        // -----------------------------------------------------

        if (principal == null) {
            throw new IllegalArgumentException(
                    "인증된 WebSocket 사용자가 아닙니다."
            );
        }


        // -----------------------------------------------------
        // Presence에서 제거할 WebSocket session
        // -----------------------------------------------------

        String sessionId =
                accessor.getSessionId();


        if (sessionId == null) {
            throw new IllegalArgumentException(
                    "WebSocket sessionId를 찾을 수 없습니다."
            );
        }


        // -----------------------------------------------------
        // Presence 제거
        // -----------------------------------------------------

        plannerPresenceService.leave(
                plannerId,
                sessionId
        );
    }


    // =========================================================
    // 실시간 커서 이동
    //
    // 클라이언트:
    //
    // SEND
    // /app/planners/{plannerId}/cursor
    //
    // body:
    // {
    //   "clientId": "...",
    //   "x": 0.5,
    //   "y": 0.3,
    //   "route": "/planner/timeline"
    // }
    //
    //
    // PlannerCursorService에서:
    //
    // /topic/planners/{plannerId}/cursor
    //
    // 로 broadcast한다.
    //
    //
    // 중요:
    // Cursor에서는 sessionId를 사용하지 않는다.
    //
    // 프론트에서 생성한 clientId를 그대로 서버에 전달하고
    // 다시 broadcast해서 자기 Cursor인지 판별한다.
    // =========================================================

    @MessageMapping("/planners/{plannerId}/cursor")
    public void moveCursor(
            @DestinationVariable Long plannerId,
            Principal principal,
            PlannerCursorService.CursorRequest request
    ) {

        // -----------------------------------------------------
        // WebSocket 인증 확인
        // -----------------------------------------------------

        if (principal == null) {
            throw new IllegalArgumentException(
                    "인증된 WebSocket 사용자가 아닙니다."
            );
        }


        // -----------------------------------------------------
        // Cursor 처리
        //
        // sessionId는 넘기지 않는다.
        //
        // request 안의 clientId를
        // PlannerCursorService가 그대로 broadcast한다.
        // -----------------------------------------------------

        plannerCursorService.moveCursor(
                plannerId,
                principal.getName(),
                request
        );
    }
}