package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "settlement_contributions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_settlement_contribution_member",
                        columnNames = {
                                "group_id",
                                "member_id"
                        }
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class SettlementContribution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "contribution_id")
    private Long contributionId;

    // 공동경비
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private SettlementGroup group;

    // 납부 대상 멤버
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private PlannerMember member;

    // 납부해야 하는 금액
    @Column(name = "required_amount", nullable = false)
    private Long requiredAmount;

    // 실제 입금 확인된 금액
    @Builder.Default
    @Column(name = "paid_amount", nullable = false)
    private Long paidAmount = 0L;

    // 납부 상태
    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(nullable = false, length = 20)
    private ContributionStatus status = ContributionStatus.PENDING;

    // 입금 확인 일시
    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    // 입금 확인자
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "confirmed_by_member_id")
    private PlannerMember confirmedBy;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // 납부 예정 금액 변경
    public void updateRequiredAmount(Long requiredAmount) {
        this.requiredAmount = requiredAmount;
        refreshStatus();
    }

    // 관리자가 실제 입금액 확인
    public void confirmPayment(
            Long paidAmount,
            PlannerMember confirmedBy
    ) {
        this.paidAmount = paidAmount;
        this.confirmedBy = confirmedBy;
        this.confirmedAt = LocalDateTime.now();

        refreshStatus();
    }

    // 입금 확인 취소
    public void cancelConfirmation() {
        this.paidAmount = 0L;
        this.confirmedBy = null;
        this.confirmedAt = null;
        this.status = ContributionStatus.PENDING;
    }

    // 납부 상태 계산
    private void refreshStatus() {

        if (paidAmount == null || paidAmount <= 0) {
            this.status = ContributionStatus.PENDING;
            return;
        }

        if (paidAmount >= requiredAmount) {
            this.status = ContributionStatus.COMPLETED;
            return;
        }

        this.status = ContributionStatus.PARTIAL;
    }
}