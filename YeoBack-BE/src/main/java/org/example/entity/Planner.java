package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "planners")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Planner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "planner_id")
    private Long plannerId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(nullable = false)
    private boolean shared;

    @Column(name = "invite_code", unique = true, length = 50)
    private String inviteCode;

    // 총 여행 예산 (원) — 아직 안 정했으면 null
    @Column(name = "total_budget")
    private Long totalBudget;

    /**
     * Note 템플릿의 문서 내용.
     *
     * 지금은 자유 텍스트를 저장할 수 있고,
     * 이후 Notion처럼 블록 구조를 만들 때는 JSON 문자열을 그대로 저장한다.
     *
     * 예)
     * [
     *   { "type": "text", "content": "여기 어떰?" },
     *   { "type": "detail", "detailId": 12 }
     * ]
     *
     * 장소 카드의 실제 장소명/사진/주소는 여기 복사하지 않고
     * detailId를 통해 TravelDetail을 참조한다.
     */
    @Column(name = "note_content", columnDefinition = "LONGTEXT")
    private String noteContent;

    @OneToMany(mappedBy = "planner", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TravelGroup> travelGroups;

    @OneToMany(mappedBy = "planner", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TravelDetail> travelDetails;

    @OneToMany(mappedBy = "planner", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PlannerExpense> plannerExpenses;

    public void update(
            String title,
            LocalDate startDate,
            LocalDate endDate,
            boolean shared,
            Long totalBudget
    ) {
        this.title = title;
        this.startDate = startDate;
        this.endDate = endDate;
        this.shared = shared;
        this.totalBudget = totalBudget;
    }

    /**
     * Note 자동저장용.
     * plain text / JSON 문자열 모두 그대로 저장할 수 있다.
     */
    public void updateNoteContent(String noteContent) {
        this.noteContent = noteContent;
    }

    public static String generateInviteCode() {
        return UUID.randomUUID()
                .toString()
                .substring(0, 8)
                .toUpperCase();
    }
}
