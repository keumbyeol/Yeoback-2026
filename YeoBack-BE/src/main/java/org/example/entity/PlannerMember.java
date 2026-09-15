package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "planner_member",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_planner_member_planner_user",
                        columnNames = {"planner_id", "user_id"}
                )
        }
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlannerMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long memberId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id", nullable = false)
    private Planner planner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PlannerMemberRole role;
}