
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

    // 읽기 전용 여행 공유 링크용 토큰
    // 기존 일행 초대 코드와는 별도로 사용
    @Column(name = "share_token", unique = true, length = 36)
    private String shareToken;

    @Column(name = "total_budget")
    private Long totalBudget;

    @Column(name = "region", length = 100)
    private String region;

    @Column(name = "cover_image_url", length = 1000)
    private String coverImageUrl;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "planner_themes",
            joinColumns = @JoinColumn(name = "planner_id")
    )
    @Column(name = "theme", nullable = false, length = 30)
    @Builder.Default
    private List<String> themes = new ArrayList<>();

    @Column(name = "companion_type", length = 20)
    private String companionType;

    @Column(name = "note_content", columnDefinition = "LONGTEXT")
    private String noteContent;

    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<PlannerMember> plannerMembers;

    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<TravelDetail> travelDetails;

    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<PlannerExpense> plannerExpenses;

    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<Checklist> checklists;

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

    // 공유 링크가 없으면 생성하고,
    // 이미 있으면 기존 토큰을 재사용
    public String createShareToken() {
        if (this.shareToken == null ||
                this.shareToken.isBlank()) {
            this.shareToken = UUID.randomUUID().toString();
        }

        return this.shareToken;
    }

    // 공유 링크 비활성화
    public void revokeShareToken() {
        this.shareToken = null;
    }
}
