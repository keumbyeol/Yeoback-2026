package org.example.config;

import lombok.RequiredArgsConstructor;
import org.example.repository.TravelGroupRepository;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

import java.security.Principal;

@Component
@RequiredArgsConstructor
public class StompChannelInterceptor implements ChannelInterceptor {

    private final JwtUtil jwtUtil;
    private final TravelGroupRepository travelGroupRepository;

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            String authHeader = accessor.getFirstNativeHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("인증 토큰이 없습니다.");
            }

            String token = authHeader.substring(7);
            if (!jwtUtil.validateToken(token)) {
                throw new IllegalArgumentException("유효하지 않은 토큰입니다.");
            }

            String email = jwtUtil.extractEmail(token);
            accessor.setUser((Principal) () -> email); // 이후 SUBSCRIBE 등에서 accessor.getUser()로 조회 가능
        }

        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            String destination = accessor.getDestination(); // 예: /sub/planners/12
            Principal user = accessor.getUser();

            if (destination != null && destination.startsWith("/sub/planners/") && user != null) {
                Long plannerId = extractPlannerId(destination);
                boolean isMember = travelGroupRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, user.getName());

                if (!isMember) {
                    throw new IllegalArgumentException("해당 플래너에 접근 권한이 없습니다.");
                }
            }
        }

        return message;
    }

    private Long extractPlannerId(String destination) {
        String[] parts = destination.split("/");
        return Long.parseLong(parts[parts.length - 1]);
    }
}