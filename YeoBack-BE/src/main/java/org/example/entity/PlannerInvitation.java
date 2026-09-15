package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "planner_invitation")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlannerInvitation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long invitationId;

    // 초대할 플래너
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id", nullable = false)
    private Planner planner;

    // 초대한 사용자
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inviter_id", nullable = false)
    private User inviter;

    /*
     * 앱 내부 친구 초대일 경우 사용
     *
     * 이메일 초대의 경우 아직 가입하지 않은 사용자일 수도 있기 때문에
     * nullable = true
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invitee_id")
    private User invitee;

    /*
     * 이메일 초대일 경우 사용
     * 친구 초대라면 null 가능
     */
    @Column(length = 255)
    private String email;

    /*
     * 이메일 초대 링크에 사용할 토큰
     * 예:
     * /invite/accept?token=xxxxx
     */
    @Column(unique = true, length = 100)
    private String token;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private InvitationType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private InvitationStatus status;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime expiresAt;

    @PrePersist
    protected void onCreate() {

        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }

        if (status == null) {
            status = InvitationStatus.PENDING;
        }
    }

    public void accept() {
        this.status = InvitationStatus.ACCEPTED;
    }

    public void reject() {
        this.status = InvitationStatus.REJECTED;
    }

    public void expire() {
        this.status = InvitationStatus.EXPIRED;
    }
}