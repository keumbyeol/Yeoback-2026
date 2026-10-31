package org.example.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.example.service.ChatRoomService;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Component
@RequiredArgsConstructor
public class ChatStompAccessInterceptor implements ChannelInterceptor {
    private final ChatRoomService chatRooms;
    private final PlannerRepository plannerRepository;
    private final PlannerMemberRepository plannerMemberRepository;

    private static final Pattern CHAT_TOPIC = Pattern.compile("^/topic/chat/(\\d+)(?:/presence)?$");
    private static final Pattern CHAT_APP = Pattern.compile("^/app/chat/(\\d+)/(?:send|join|leave)$");
    private static final Pattern PLANNER_TOPIC = Pattern.compile("^/topic/planners/(\\d+)/(?:presence|changes|cursor)$");
    private static final Pattern PLANNER_APP = Pattern.compile("^/app/planners/(\\d+)/(join|leave|cursor)$");

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        try {
            return check(message);
        } catch (RuntimeException e) {
            // 진짜 원인을 서버 로그에서 확인하기 위한 로그
            StompHeaderAccessor a = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
            log.error("STOMP 접근 검사 실패 command={} destination={} user={}",
                    a != null ? a.getCommand() : null,
                    a != null ? a.getDestination() : null,
                    a != null ? a.getUser() : null, e);
            throw e;
        }
    }

    private Message<?> check(Message<?> message) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) return message;

        StompCommand command = accessor.getCommand();
        if (command != StompCommand.SEND && command != StompCommand.SUBSCRIBE) return message;

        if (accessor.getUser() == null) throw new IllegalArgumentException("WebSocket 인증이 필요합니다.");
        String destination = accessor.getDestination();
        if (destination == null) throw new IllegalArgumentException("대상 경로가 없습니다.");
        String email = accessor.getUser().getName();
        boolean subscribe = command == StompCommand.SUBSCRIBE;

        // ---- 채팅 ----
        Matcher chat = (subscribe ? CHAT_TOPIC : CHAT_APP).matcher(destination);
        if (chat.matches()) {
            chatRooms.requireAccess(Long.valueOf(chat.group(1)), email);
            return message;
        }

        // ---- 플래너 ----
        Matcher planner = (subscribe ? PLANNER_TOPIC : PLANNER_APP).matcher(destination);
        if (planner.matches()) {
            Long plannerId = Long.valueOf(planner.group(1));

            // 커서/나가기는 초당 여러 번 오므로 DB 검사를 건너뜀 (구독/입장 때 이미 검사함)
            if (!subscribe && !"join".equals(planner.group(2))) return message;

            requirePlannerAccess(plannerId, email);
            return message;
        }

        if (destination.startsWith("/topic/chat/") || destination.startsWith("/app/chat/")
                || destination.startsWith("/topic/planners/") || destination.startsWith("/app/planners/")) {
            throw new IllegalArgumentException("허용되지 않은 WebSocket 경로입니다.");
        }
        return message;
    }

    private void requirePlannerAccess(Long plannerId, String email) {
        // 엔티티를 로딩하지 않고 exists 쿼리로 처리 → LAZY 문제 없음
        boolean owner = plannerRepository.existsByPlannerIdAndOwner_Email(plannerId, email);
        boolean member = plannerMemberRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, email);
        if (!owner && !member) throw new IllegalArgumentException("플래너 접근 권한이 없습니다.");
    }
}