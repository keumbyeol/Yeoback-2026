package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "settlement_groups",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_settlement_group_planner",
                        columnNames = {"planner_id"}
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class SettlementGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "group_id")
    private Long groupId;

    // 공동경비가 속한 플래너
    // 플래너당 공동경비는 하나만 생성 가능
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "planner_id",
            nullable = false,
            unique = true
    )
    private Planner planner;

    // 공동경비 관리자
    // 플래너 생성자와 달라도 됨
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "manager_member_id",
            nullable = false
    )
    private PlannerMember manager;

    // 공동경비 목표 금액
    @Column(name = "target_amount", nullable = false)
    private Long targetAmount;

    // 공동경비 이름
    @Column(name = "group_name", nullable = false, length = 100)
    private String groupName;

    // 설명
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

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

    // 공동경비 정보 수정
    public void update(
            String groupName,
            Long targetAmount,
            String description
    ) {
        this.groupName = groupName;
        this.targetAmount = targetAmount;
        this.description = description;
    }

    // 공동경비 관리자 변경
    public void changeManager(PlannerMember manager) {
        this.manager = manager;
    }
}