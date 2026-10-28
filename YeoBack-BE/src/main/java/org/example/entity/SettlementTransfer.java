package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "settlement_transfers",
        indexes = {
                @Index(
                        name = "idx_settlement_transfer_expense",
                        columnList = "settlement_expense_id"
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class SettlementTransfer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transfer_id")
    private Long transferId;

    // 어떤 선결제 지출에 대한 송금인지
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "settlement_expense_id",
            nullable = false
    )
    private SettlementExpense expense;

    // 송금해야 하는 사람
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "sender_member_id",
            nullable = false
    )
    private PlannerMember sender;

    // 송금받는 사람 (선결제자)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "receiver_member_id",
            nullable = false
    )
    private PlannerMember receiver;

    // 송금 금액
    @Column(name = "amount", nullable = false)
    private Long amount;

    // 송금 상태
    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(name = "status", nullable = false, length = 20)
    private SettlementTransferStatus status =
            SettlementTransferStatus.PENDING;

    // 완료 확인 일시
    @Column(name = "confirmed_at")
    private LocalDateTime confirmedAt;

    // 완료 확인자
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "confirmed_by_member_id")
    private PlannerMember confirmedBy;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // 정산 금액 변경
    public void updateAmount(Long amount) {
        this.amount = amount;
    }

    // 정산 완료 확인
    public void confirm(PlannerMember confirmedBy) {
        this.status = SettlementTransferStatus.COMPLETED;
        this.confirmedBy = confirmedBy;
        this.confirmedAt = LocalDateTime.now();
    }

    // 완료 취소
    public void cancelConfirmation() {
        this.status = SettlementTransferStatus.PENDING;
        this.confirmedBy = null;
        this.confirmedAt = null;
    }
}