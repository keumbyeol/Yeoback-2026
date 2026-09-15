package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.NotificationDto;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;


@Service
@RequiredArgsConstructor
public class NotificationSocketService {

    private final SimpMessagingTemplate messagingTemplate;


    /**
     * 특정 사용자에게 새 알림을 실시간 전송한다.
     *
     * WebSocket Principal의 name이 email이므로
     * email을 사용자 식별자로 사용한다.
     *
     * 프론트 구독 주소:
     * /user/queue/notifications
     */
    public void sendNotification(
            String email,
            NotificationDto.Response notification
    ) {

        messagingTemplate.convertAndSendToUser(
                email,
                "/queue/notifications",
                notification
        );
    }
}