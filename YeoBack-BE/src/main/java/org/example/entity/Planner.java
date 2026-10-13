package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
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

    @Column(name = "total_budget")
    private Long totalBudget;

    @Column(name = "region", length = 100)
    private String region;

    @Column(name = "cover_image_url", length = 1000)
    private String coverImageUrl;

    // 여행 테마: 여러 개 선택 가능. 별도 테이블 planner_themes에 저장.
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "planner_themes",
            joinColumns = @JoinColumn(name = "planner_id")
    )
    @Column(name = "theme", nullable = false, length = 30)
    @Builder.Default
    private List<String> themes = new ArrayList<>();

    // 동행 유형: 하나만 선택
    @Column(name = "companion_type", length = 20)
    private String companionType;

    @Column(name = "note_content", columnDefinition = "LONGTEXT")
    private String noteContent;

    // 플래너 멤버
    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<PlannerMember> plannerMembers;

    // 여행 일정
    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<TravelDetail> travelDetails;

    // 여행 지출
    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<PlannerExpense> plannerExpenses;

    // 기존 시그니처 유지. 일정(TravelDetail)은 변경하지 않음.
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

    public void updateThemes(List<String> themes) {
        if (this.themes == null) {
            this.themes = new ArrayList<>();
        }

        this.themes.clear();
        this.themes.addAll(themes);
    }

    public void updateCompanionType(String companionType) {
        this.companionType = companionType;
    }

    public void updateRegion(String region) {
        this.region = region;
    }

    // null: 유지, 공백: 삭제, URL: 변경
    public void updateCoverImageUrl(String coverImageUrl) {
        if (coverImageUrl == null) {
            return;
        }

        this.coverImageUrl =
                coverImageUrl.isBlank() ? null : coverImageUrl;
    }

    public void updateNoteContent(String noteContent) {
        this.noteContent = noteContent;
    }

    public static String generateInviteCode() {
        return UUID.randomUUID()
                .toString()
                .substring(0, 8)
                .toUpperCase();
    }

    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<Checklist> checklists;
}