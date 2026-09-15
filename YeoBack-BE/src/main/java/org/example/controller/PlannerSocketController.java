package org.example.controller;

import lombok.RequiredArgsConstructor;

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


    // =========================================================
    // 플래너 입장
    //
    // 클라이언트:
    //
    // SEND
    // /app/planners/{plannerId}/join
    //
    // 예:
    // /app/planners/10/join
    // =========================================================

    @MessageMapping("/planners/{plannerId}/join")
    public void joinPlanner(
            @DestinationVariable Long plannerId,
            Principal principal,
            StompHeaderAccessor accessor
    ) {

        // -----------------------------------------------------
        // JOIN 메시지가 Controller까지 도착했는지 확인
        // -----------------------------------------------------

        System.out.println(
                "🔥 [PlannerSocket] JOIN 도착"
                        + " plannerId=" + plannerId
                        + " principal="
                        + (principal != null ? principal.getName() : "null")
                        + " sessionId=" + accessor.getSessionId()
        );


        // -----------------------------------------------------
        // WebSocket 인증 확인
        // -----------------------------------------------------

        if (principal == null) {

            System.out.println(
                    "❌ [PlannerSocket] JOIN 실패 - principal 없음"
            );

            throw new IllegalArgumentException(
                    "인증된 WebSocket 사용자가 아닙니다."
            );
        }


        // -----------------------------------------------------
        // 현재 WebSocket sessionId
        // -----------------------------------------------------

        String sessionId =
                accessor.getSessionId();


        if (sessionId == null) {

            System.out.println(
                    "❌ [PlannerSocket] JOIN 실패 - sessionId 없음"
            );

            throw new IllegalArgumentException(
                    "WebSocket sessionId를 찾을 수 없습니다."
            );
        }


        // -----------------------------------------------------
        // WebSocketAuthInterceptor에서 등록한 email
        // -----------------------------------------------------

        String email =
                principal.getName();


        // -----------------------------------------------------
        // Presence 등록
        // -----------------------------------------------------

        System.out.println(
                "🔥 [PlannerSocket] PresenceService.join 호출"
                        + " plannerId=" + plannerId
                        + " email=" + email
                        + " sessionId=" + sessionId
        );

        plannerPresenceService.join(
                plannerId,
                email,
                sessionId
        );

        System.out.println(
                "✅ [PlannerSocket] PresenceService.join 완료"
                        + " plannerId=" + plannerId
                        + " email=" + email
        );
    }


    // =========================================================
    // 플래너 나가기
    //
    // WebSocket 연결 자체를 끊는 것이 아니다.
    //
    // 알림 WebSocket은 계속 유지하면서
    // 해당 플래너의 접속자 목록에서만 제거한다.
    //
    // 클라이언트:
    //
    // SEND
    // /app/planners/{plannerId}/leave
    //
    // 예:
    // /app/planners/10/leave
    // =========================================================

    @MessageMapping("/planners/{plannerId}/leave")
    public void leavePlanner(
            @DestinationVariable Long plannerId,
            Principal principal,
            StompHeaderAccessor accessor
    ) {

        // -----------------------------------------------------
        // LEAVE 메시지가 Controller까지 도착했는지 확인
        // -----------------------------------------------------

        System.out.println(
                "🔥 [PlannerSocket] LEAVE 도착"
                        + " plannerId=" + plannerId
                        + " principal="
                        + (principal != null ? principal.getName() : "null")
                        + " sessionId=" + accessor.getSessionId()
        );


        // -----------------------------------------------------
        // 인증 확인
        // -----------------------------------------------------

        if (principal == null) {

            System.out.println(
                    "❌ [PlannerSocket] LEAVE 실패 - principal 없음"
            );

            throw new IllegalArgumentException(
                    "인증된 WebSocket 사용자가 아닙니다."
            );
        }


        // -----------------------------------------------------
        // 현재 WebSocket sessionId
        // -----------------------------------------------------

        String sessionId =
                accessor.getSessionId();


        if (sessionId == null) {

            System.out.println(
                    "❌ [PlannerSocket] LEAVE 실패 - sessionId 없음"
            );

            throw new IllegalArgumentException(
                    "WebSocket sessionId를 찾을 수 없습니다."
            );
        }


        // -----------------------------------------------------
        // 해당 플래너 presence에서만 제거
        // -----------------------------------------------------

        System.out.println(
                "🔥 [PlannerSocket] PresenceService.leave 호출"
                        + " plannerId=" + plannerId
                        + " sessionId=" + sessionId
        );

        plannerPresenceService.leave(
                plannerId,
                sessionId
        );

        System.out.println(
                "✅ [PlannerSocket] PresenceService.leave 완료"
                        + " plannerId=" + plannerId
        );
    }
}