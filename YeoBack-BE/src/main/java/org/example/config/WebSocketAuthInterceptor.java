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


            // =================================================
            // Authorization 헤더 확인
            // =================================================

            if (
                    authorization == null ||
                            !authorization.startsWith(
                                    "Bearer "
                            )
            ) {

                System.out.println(
                        "[WebSocket] Authorization 헤더 오류"
                );

                throw new IllegalArgumentException(
                        "WebSocket 인증 토큰이 없습니다."
                );
            }


            // =================================================
            // Bearer 제거
            // =================================================

            String token =
                    authorization.substring(7);


            System.out.println(
                    "[WebSocket] JWT 검증 시작"
            );


            // =================================================
            // JWT 유효성 검사
            // =================================================

            boolean valid;

            try {

                valid =
                        jwtUtil.validateToken(
                                token
                        );

                System.out.println(
                        "[WebSocket] JWT 검증 결과 = "
                                + valid
                );

            } catch (Exception e) {

                System.out.println(
                        "[WebSocket] JWT 검증 중 예외 발생"
                );

                System.out.println(
                        "[WebSocket] JWT 검증 예외 타입 = "
                                + e.getClass().getName()
                );

                System.out.println(
                        "[WebSocket] JWT 검증 예외 메시지 = "
                                + e.getMessage()
                );

                throw e;
            }


            if (!valid) {

                System.out.println(
                        "[WebSocket] JWT가 유효하지 않음"
                );

                throw new IllegalArgumentException(
                        "유효하지 않은 WebSocket 인증 토큰입니다."
                );
            }


            // =================================================
            // 이메일 추출
            // =================================================

            System.out.println(
                    "[WebSocket] email 추출 시작"
            );


            String email;

            try {

                email =
                        jwtUtil.extractEmail(
                                token
                        );

                System.out.println(
                        "[WebSocket] email 추출 성공 = "
                                + email
                );

            } catch (Exception e) {

                System.out.println(
                        "[WebSocket] email 추출 중 예외 발생"
                );

                System.out.println(
                        "[WebSocket] email 추출 예외 타입 = "
                                + e.getClass().getName()
                );

                System.out.println(
                        "[WebSocket] email 추출 예외 메시지 = "
                                + e.getMessage()
                );

                throw e;
            }


            // =================================================
            // Principal 생성
            // =================================================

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