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


@Component
@RequiredArgsConstructor
public class WebSocketAuthInterceptor
        implements ChannelInterceptor {

    private final JwtUtil jwtUtil;


    @Override
    public Message<?> preSend(
            Message<?> message,
            MessageChannel channel
    ) {

        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(
                        message,
                        StompHeaderAccessor.class
                );


        if (accessor == null) {

            System.out.println(
                    "[WebSocket] accessor 없음"
            );

            return message;
        }


        StompCommand command =
                accessor.getCommand();


        System.out.println(
                "[WebSocket] STOMP command = "
                        + command
        );


        System.out.println(
                "[WebSocket] Principal = "
                        + (
                        accessor.getUser() != null
                                ? accessor.getUser().getName()
                                : "null"
                )
        );


        // =====================================================
        // CONNECT에서만 JWT 인증
        // =====================================================

        if (
                StompCommand.CONNECT.equals(
                        command
                )
        ) {

            String authorization =
                    accessor.getFirstNativeHeader(
                            "Authorization"
                    );


            System.out.println(
                    "[WebSocket] CONNECT Authorization 존재 = "
                            + (authorization != null)
            );


            if (
                    authorization == null ||
                            !authorization.startsWith(
                                    "Bearer "
                            )
            ) {

                throw new IllegalArgumentException(
                        "WebSocket 인증 토큰이 없습니다."
                );
            }


            String token =
                    authorization.substring(7);


            if (
                    !jwtUtil.validateToken(
                            token
                    )
            ) {

                throw new IllegalArgumentException(
                        "유효하지 않은 WebSocket 인증 토큰입니다."
                );
            }


            String email =
                    jwtUtil.extractEmail(
                            token
                    );


            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            email,
                            null,
                            Collections.emptyList()
                    );


            accessor.setUser(
                    authentication
            );


            System.out.println(
                    "[WebSocket] CONNECT 인증 성공 = "
                            + email
            );
        }


        return message;
    }
}