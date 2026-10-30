package org.example.config;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor implements ChannelInterceptor {
    private final JwtUtil jwtUtil;
    private static final Pattern CHAT_TOPIC = Pattern.compile("^/topic/chat/(\\d+)(?:/presence)?$");
    private static final Pattern CHAT_APP = Pattern.compile("^/app/chat/(\\d+)/(?:send|join|leave)$");

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) return message;
        StompCommand command = accessor.getCommand();
        if (StompCommand.CONNECT.equals(command)) {
            String auth = accessor.getFirstNativeHeader("Authorization");
            if (auth == null || !auth.startsWith("Bearer ") || auth.length() <= 7)
                throw new IllegalArgumentException("WebSocket 인증 토큰이 없습니다.");
            String token = auth.substring(7);
            if (!jwtUtil.validateToken(token)) throw new IllegalArgumentException("유효하지 않은 인증 토큰입니다.");
            String email = jwtUtil.extractEmail(token);
            accessor.setUser(new UsernamePasswordAuthenticationToken(email, null, Collections.emptyList()));
        }
        return message;
    }
}
