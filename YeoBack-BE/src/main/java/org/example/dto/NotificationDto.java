package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.entity.NotificationActionStatus;
import org.example.entity.NotificationType;

import java.time.LocalDateTime;


public class NotificationDto {

    @Getter
    @AllArgsConstructor
    public static class Response {

        private Long notificationId;

        private NotificationType type;

        private String message;

        private Long referenceId;

        // 요청 처리 상태
        private NotificationActionStatus actionStatus;

        private boolean read;

        private LocalDateTime createdAt;
    }
}