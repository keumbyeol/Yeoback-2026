package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;


@Entity
@Table(name = "notification")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long notificationId;


    // -------------------------------------------------------------------------
    // 알림을 받는 사용자
    // -------------------------------------------------------------------------

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User user;


    // -------------------------------------------------------------------------
    // 알림 종류
    // -------------------------------------------------------------------------

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private NotificationType type;


    // -------------------------------------------------------------------------
    // 화면에 표시할 알림 내용
    // -------------------------------------------------------------------------

    @Column(
            nullable = false,
            length = 255
    )
    private String message;


    // -------------------------------------------------------------------------
    // 연결된 데이터 ID
    //
    // FRIEND_REQUEST
    // -> friendId
    //
    // PLANNER_INVITATION
    // -> invitationId
    // -------------------------------------------------------------------------

    private Long referenceId;


    // -------------------------------------------------------------------------
    // 요청 처리 상태
    //
    // NONE
    // -> 일반 알림
    //
    // PENDING
    // -> 수락 / 거절 대기
    //
    // ACCEPTED
    // -> 수락 완료
    //
    // REJECTED
    // -> 거절 완료
    // -------------------------------------------------------------------------

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 20
    )
    @Builder.Default
    private NotificationActionStatus actionStatus =
            NotificationActionStatus.NONE;


    // -------------------------------------------------------------------------
    // 읽음 여부
    // -------------------------------------------------------------------------

    @Column(nullable = false)
    private boolean isRead;


    // -------------------------------------------------------------------------
    // 생성 시간
    // -------------------------------------------------------------------------

    @Column(nullable = false)
    private LocalDateTime createdAt;


    // -------------------------------------------------------------------------
    // 생성 시 기본값
    // -------------------------------------------------------------------------

    @PrePersist
    protected void onCreate() {

        if (createdAt == null) {

            createdAt =
                    LocalDateTime.now();
        }


        if (actionStatus == null) {

            actionStatus =
                    NotificationActionStatus.NONE;
        }


        isRead = false;
    }


    // -------------------------------------------------------------------------
    // 읽음 처리
    // -------------------------------------------------------------------------

    public void read() {

        this.isRead =
                true;
    }


    // -------------------------------------------------------------------------
    // 요청 대기
    // -------------------------------------------------------------------------

    public void pending() {

        this.actionStatus =
                NotificationActionStatus.PENDING;
    }


    // -------------------------------------------------------------------------
    // 요청 수락 완료
    // -------------------------------------------------------------------------

    public void accept() {

        this.actionStatus =
                NotificationActionStatus.ACCEPTED;

        this.isRead =
                true;
    }


    // -------------------------------------------------------------------------
    // 요청 거절 완료
    // -------------------------------------------------------------------------

    public void reject() {

        this.actionStatus =
                NotificationActionStatus.REJECTED;

        this.isRead =
                true;
    }
}