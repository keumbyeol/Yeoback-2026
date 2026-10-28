package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.NotificationDto;

import org.example.entity.Notification;
import org.example.entity.NotificationActionStatus;
import org.example.entity.NotificationType;
import org.example.entity.User;

import org.example.repository.NotificationRepository;
import org.example.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotificationService {

    private final NotificationRepository notificationRepository;

    private final UserRepository userRepository;

    /*
     * WebSocket 실시간 알림 전송 담당
     */
    private final NotificationSocketService notificationSocketService;


    // =========================================================================
    // 전체 알림 조회
    // =========================================================================

    public List<NotificationDto.Response> getNotifications(
            String email
    ) {

        User user =
                findUser(email);


        return notificationRepository
                .findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================================
    // 읽지 않은 알림 조회
    // =========================================================================

    public List<NotificationDto.Response> getUnreadNotifications(
            String email
    ) {

        User user =
                findUser(email);


        return notificationRepository
                .findByUserAndIsReadFalseOrderByCreatedAtDesc(
                        user
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================================
    // 읽지 않은 알림 개수
    // =========================================================================

    public long getUnreadCount(
            String email
    ) {

        User user =
                findUser(email);


        return notificationRepository
                .countByUserAndIsReadFalse(
                        user
                );
    }


    // =========================================================================
    // 알림 하나 읽음 처리
    // =========================================================================

    @Transactional
    public NotificationDto.Response readNotification(
            Long notificationId,
            String email
    ) {

        Notification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "알림을 찾을 수 없습니다."
                                        )
                        );


        // 자기 알림만 읽을 수 있음
        if (!notification
                .getUser()
                .getEmail()
                .equals(email)) {

            throw new RuntimeException(
                    "해당 알림에 접근할 권한이 없습니다."
            );
        }


        notification.read();


        return toResponse(
                notification
        );
    }


    // =========================================================================
    // 모든 알림 읽음 처리
    // =========================================================================

    @Transactional
    public void readAllNotifications(
            String email
    ) {

        User user =
                findUser(email);


        List<Notification> notifications =
                notificationRepository
                        .findByUserAndIsReadFalseOrderByCreatedAtDesc(
                                user
                        );


        notifications.forEach(
                Notification::read
        );
    }


    // =========================================================================
    // 알림 생성
    //
    // FRIEND_REQUEST / PLANNER_INVITATION
    // -> PENDING
    //
    // FRIEND_ACCEPTED / PLANNER_INVITATION_ACCEPTED
    // -> NONE
    //
    // 알림 생성 후
    // 1. DB 저장
    // 2. WebSocket으로 해당 사용자에게 실시간 전송
    // =========================================================================

    @Transactional
    public Notification createNotification(
            User user,
            NotificationType type,
            String message,
            Long referenceId
    ) {

        NotificationActionStatus actionStatus =
                getInitialActionStatus(
                        type
                );


        Notification notification =
                Notification.builder()
                        .user(user)
                        .type(type)
                        .message(message)
                        .referenceId(referenceId)
                        .actionStatus(actionStatus)
                        .isRead(false)
                        .build();


        // =====================================================
        // DB 저장
        // =====================================================

        Notification savedNotification =
                notificationRepository.save(
                        notification
                );


        // =====================================================
        // WebSocket 실시간 전송
        //
        // 해당 사용자가 현재 접속 중이라면
        // /user/queue/notifications 로 즉시 전달된다.
        //
        // 접속 중이 아니더라도 DB에는 이미 저장되어 있으므로
        // 나중에 REST API로 알림을 조회할 수 있다.
        // =====================================================

        notificationSocketService.sendNotification(
                user.getEmail(),
                toResponse(savedNotification)
        );


        return savedNotification;
    }


    // =========================================================================
    // 이메일을 이용한 알림 생성
    // =========================================================================

    @Transactional
    public Notification createNotification(
            String userEmail,
            NotificationType type,
            String message,
            Long referenceId
    ) {

        User user =
                findUser(userEmail);


        /*
         * 위의 createNotification(User, ...)을 호출하므로
         *
         * DB 저장
         * +
         * WebSocket 실시간 전송
         *
         * 둘 다 자동으로 처리된다.
         */
        return createNotification(
                user,
                type,
                message,
                referenceId
        );
    }


    // =========================================================================
    // 요청 알림 수락 완료 처리
    //
    // 예:
    //
    // FRIEND_REQUEST + friendId
    // PLANNER_INVITATION + invitationId
    // =========================================================================

    @Transactional
    public void acceptRequestNotification(
            User user,
            NotificationType type,
            Long referenceId
    ) {

        Notification notification =
                notificationRepository
                        .findByUserAndTypeAndReferenceId(
                                user,
                                type,
                                referenceId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "요청 알림을 찾을 수 없습니다."
                                        )
                        );


        notification.accept();
    }


    // =========================================================================
    // 요청 알림 거절 완료 처리
    // =========================================================================

    @Transactional
    public void rejectRequestNotification(
            User user,
            NotificationType type,
            Long referenceId
    ) {

        Notification notification =
                notificationRepository
                        .findByUserAndTypeAndReferenceId(
                                user,
                                type,
                                referenceId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "요청 알림을 찾을 수 없습니다."
                                        )
                        );


        notification.reject();
    }


    // =========================================================================
    // 알림 종류에 따른 최초 ActionStatus
    // =========================================================================

    private NotificationActionStatus getInitialActionStatus(
            NotificationType type
    ) {

        if (
                type == NotificationType.FRIEND_REQUEST ||
                        type == NotificationType.PLANNER_INVITATION ||
                        type == NotificationType.SETTLEMENT_TRANSFER_REQUEST ||
                        type == NotificationType.GROUP_CONTRIBUTION_REQUEST
        ) {

            return NotificationActionStatus.PENDING;
        }


        return NotificationActionStatus.NONE;
    }


    // =========================================================================
    // 사용자 조회
    // =========================================================================

    private User findUser(
            String email
    ) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(
                        () ->
                                new RuntimeException(
                                        "사용자를 찾을 수 없습니다."
                                )
                );
    }


    // =========================================================================
    // DTO 변환
    // =========================================================================

    private NotificationDto.Response toResponse(
            Notification notification
    ) {

        return new NotificationDto.Response(
                notification.getNotificationId(),
                notification.getType(),
                notification.getMessage(),
                notification.getReferenceId(),
                notification.getActionStatus(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
