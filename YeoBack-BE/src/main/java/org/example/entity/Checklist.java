package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "checklist", indexes = @Index(name = "idx_checklist_planner", columnList = "planner_id"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Checklist {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "checklist_id")
    private Long checklistId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id", nullable = false)
    private Planner planner;

    @Column(name = "content", nullable = false, length = 255)
    private String content;

    @Column(name = "is_checked", nullable = false)
    @Builder.Default
    private boolean checked = false;

    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private boolean deleted = false;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    public void update(String content, Boolean checked) {
        if (content != null) this.content = content;
        if (checked != null) this.checked = checked;
    }

    public void markDeleted() { this.deleted = true; }
}
