package org.example.listener;

import lombok.RequiredArgsConstructor;

import org.example.service.PlannerPresenceService;

import org.springframework.context.event.EventListener;

import org.springframework.stereotype.Component;

import org.springframework.web.socket.messaging.SessionDisconnectEvent;


@Component
@RequiredArgsConstructor
public class WebSocketEventListener {

    private final PlannerPresenceService plannerPresenceService;


    // =========================================================
    // WebSocket 연결 종료
    // =========================================================

    @EventListener
    public void handleWebSocketDisconnect(
            SessionDisconnectEvent event
    ) {

        String sessionId =
                event.getSessionId();


        System.out.println(
                "[WebSocket] DISCONNECT"
                        + " sessionId="
                        + sessionId
        );


        plannerPresenceService.disconnect(
                sessionId
        );
    }
}