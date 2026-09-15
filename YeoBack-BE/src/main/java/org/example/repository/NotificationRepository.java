package org.example.repository;

import org.example.entity.Notification;
import org.example.entity.NotificationType;
import org.example.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface NotificationRepository
        extends JpaRepository<Notification, Long> {


    // =========================================================================
    // 전체 알림
    // =========================================================================

    List<Notification>
    findByUserOrderByCreatedAtDesc(
            User user
    );


    // =========================================================================
    // 읽지 않은 알림
    // =========================================================================

    List<Notification>
    findByUserAndIsReadFalseOrderByCreatedAtDesc(
            User user
    );


    // =========================================================================
    // 읽지 않은 알림 개수
    // =========================================================================

    long countByUserAndIsReadFalse(
            User user
    );


    // =========================================================================
    // 요청과 연결된 알림 찾기
    //
    // FRIEND_REQUEST
    // referenceId = friendId
    //
    // PLANNER_INVITATION
    // referenceId = invitationId
    // =========================================================================

    Optional<Notification>
    findByUserAndTypeAndReferenceId(
            User user,
            NotificationType type,
            Long referenceId
    );
}