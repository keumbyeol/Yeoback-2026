package org.example.config;

import lombok.RequiredArgsConstructor;
import org.example.service.GlobalPresenceService;
import org.example.service.PlannerPresenceService;
import org.example.service.PresenceBroadcastService;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;
import java.security.Principal;

@Component
@RequiredArgsConstructor
public class WebSocketDisconnectListener {
    private final GlobalPresenceService globalPresence;
    private final PresenceBroadcastService broadcasts;
    private final PlannerPresenceService plannerPresence;

    @EventListener
    public void connected(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        if (principal == null) return;
        if (globalPresence.connect(accessor.getSessionId(), principal.getName())) {
            broadcasts.changed(broadcasts.userIdByEmail(principal.getName()));
        }
    }

    @EventListener
    public void disconnected(SessionDisconnectEvent event) {
        // 플래너 화면 프로필은 해당 플래너에 실제 입장했던 세션만 정리합니다.
        plannerPresence.disconnect(event.getSessionId());
        // 채팅 온라인 상태는 앱 전체 연결 기준으로 정리합니다.
        Long offlineUserId = globalPresence.disconnect(event.getSessionId());
        if (offlineUserId != null) broadcasts.changed(offlineUserId);
    }
}
