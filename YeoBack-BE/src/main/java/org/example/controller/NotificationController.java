package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.NotificationDto;
import org.example.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;


    // =========================================================================
    // 전체 알림 조회
    //
    // GET /api/notifications
    // =========================================================================

    @GetMapping
    public ResponseEntity<List<NotificationDto.Response>>
    getNotifications(
            Authentication authentication
    ) {

        String email =
                authentication.getName();


        return ResponseEntity.ok(
                notificationService
                        .getNotifications(email)
        );
    }


    // =========================================================================
    // 읽지 않은 알림 조회
    //
    // GET /api/notifications/unread
    // =========================================================================

    @GetMapping("/unread")
    public ResponseEntity<List<NotificationDto.Response>>
    getUnreadNotifications(
            Authentication authentication
    ) {

        String email =
                authentication.getName();


        return ResponseEntity.ok(
                notificationService
                        .getUnreadNotifications(email)
        );
    }


    // =========================================================================
    // 읽지 않은 알림 개수
    //
    // GET /api/notifications/unread-count
    // =========================================================================

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>>
    getUnreadCount(
            Authentication authentication
    ) {

        String email =
                authentication.getName();


        long count =
                notificationService
                        .getUnreadCount(email);


        return ResponseEntity.ok(
                Map.of(
                        "count",
                        count
                )
        );
    }


    // =========================================================================
    // 알림 하나 읽음 처리
    //
    // PATCH /api/notifications/{notificationId}/read
    // =========================================================================

    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<NotificationDto.Response>
    readNotification(
            @PathVariable Long notificationId,
            Authentication authentication
    ) {

        String email =
                authentication.getName();


        return ResponseEntity.ok(
                notificationService
                        .readNotification(
                                notificationId,
                                email
                        )
        );
    }


    // =========================================================================
    // 모든 알림 읽음 처리
    //
    // PATCH /api/notifications/read-all
    // =========================================================================

    @PatchMapping("/read-all")
    public ResponseEntity<Void>
    readAllNotifications(
            Authentication authentication
    ) {

        String email =
                authentication.getName();


        notificationService
                .readAllNotifications(email);


        return ResponseEntity
                .noContent()
                .build();
    }
}