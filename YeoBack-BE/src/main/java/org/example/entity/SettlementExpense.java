package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "settlement_expenses",
        indexes = {
                @Index(
                        name = "idx_settlement_expense_planner",
                        columnList = "planner_id"
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class SettlementExpense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "settlement_expense_id")
    private Long expenseId;

    // 소속 플래너
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id", nullable = false)
    private Planner planner;

    // 지출명
    @Column(name = "title", nullable = false, length = 255)
    private String title;

    // 지출 금액
    @Column(name = "amount", nullable = false)
    private Long amount;

    // 지출 날짜
    @Column(name = "expense_date")
    private LocalDate expenseDate;

    // 지출 카테고리
    @Column(name = "category", length = 50)
    private String category;

    // 메모
    @Column(name = "memo", columnDefinition = "TEXT")
    private String memo;

    // 지출 유형
    @Enumerated(EnumType.STRING)
    @Column(name = "expense_type", nullable = false, length = 30)
    private SettlementExpenseType expenseType;

    // 선결제자
    // 개인 선결제일 때 필수
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payer_member_id")
    private PlannerMember payer;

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

    // 지출 정보 수정
    public void update(
            String title,
            Long amount,
            LocalDate expenseDate,
            String category,
            String memo,
            SettlementExpenseType expenseType,
            PlannerMember payer
    ) {
        this.title = title;
        this.amount = amount;
        this.expenseDate = expenseDate;
        this.category = category;
        this.memo = memo;
        this.expenseType = expenseType;
        this.payer = payer;
    }
}