package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "settlement_expense_shares",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_settlement_expense_share_member",
                        columnNames = {
                                "settlement_expense_id",
                                "member_id"
                        }
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class SettlementExpenseShare {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "share_id")
    private Long shareId;

    // 정산 지출
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "settlement_expense_id",
            nullable = false
    )
    private SettlementExpense expense;

    // 정산 참여자
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private PlannerMember member;

    // 개인별 부담 금액
    @Column(name = "share_amount", nullable = false)
    private Long shareAmount;

    public void updateShareAmount(Long shareAmount) {
        this.shareAmount = shareAmount;
    }
}