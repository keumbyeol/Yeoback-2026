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
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User owner;


    @Column(
            nullable = false,
            length = 255
    )
    private String title;


    @Column(name = "start_date")
    private LocalDate startDate;


    @Column(name = "end_date")
    private LocalDate endDate;


    @Column(nullable = false)
    private boolean shared;


    @Column(
            name = "invite_code",
            unique = true,
            length = 50
    )
    private String inviteCode;


    // =====================================================
    // 총 여행 예산
    // =====================================================

    /**
     * 총 여행 예산 (원)
     *
     * 아직 정하지 않았으면 null.
     */
    @Column(name = "total_budget")
    private Long totalBudget;


    // =====================================================
    // 여행 대표 이미지
    // =====================================================

    /**
     * 여행 목록 / 여행 대표 화면에서 사용할 커버 이미지.
     *
     * TravelDetail.customImageUrl과는 별개다.
     *
     * - TravelDetail 이미지:
     *   개별 일정 장소의 사진
     *
     * - Planner.coverImageUrl:
     *   여행 전체의 대표 사진
     *
     * null이면 대표 이미지가 없는 상태.
     */
    @Column(
            name = "cover_image_url",
            length = 1000
    )
    private String coverImageUrl;


    // =====================================================
    // Note
    // =====================================================

    /**
     * Note 템플릿의 문서 내용.
     *
     * 지금은 자유 텍스트를 저장할 수 있고,
     * 이후 Notion처럼 블록 구조를 만들 때는
     * JSON 문자열을 그대로 저장한다.
     *
     * 예)
     *
     * [
     *   {
     *     "type": "text",
     *     "content": "여기 어떰?"
     *   },
     *   {
     *     "type": "detail",
     *     "detailId": 12
     *   }
     * ]
     *
     * 장소 카드의 실제 장소명/사진/주소는
     * 여기 복사하지 않고 detailId를 통해
     * TravelDetail을 참조한다.
     */
    @Column(
            name = "note_content",
            columnDefinition = "LONGTEXT"
    )
    private String noteContent;


    // =====================================================
    // 관계
    // =====================================================

    @OneToMany(
            mappedBy = "planner",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<PlannerMember> travelGroups;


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


    // =====================================================
    // Planner 기본 정보 수정
    // =====================================================

    /**
     * 여행 기본 정보 수정.
     *
     * 기존 Service 코드가 깨지지 않도록
     * 기존 update(...) 시그니처는 유지한다.
     */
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


    // =====================================================
    // 대표 이미지 수정
    // =====================================================

    /**
     * 여행 대표 이미지 수정.
     *
     * 규칙:
     *
     * null
     * -> 기존 이미지 유지
     *
     * ""
     * -> 대표 이미지 삭제
     *
     * URL
     * -> 대표 이미지 변경
     */
    public void updateCoverImageUrl(
            String coverImageUrl
    ) {
        if (coverImageUrl == null) {
            return;
        }

        this.coverImageUrl =
                coverImageUrl.isBlank()
                        ? null
                        : coverImageUrl;
    }


    // =====================================================
    // Note 자동 저장
    // =====================================================

    /**
     * plain text / JSON 문자열 모두
     * 그대로 저장할 수 있다.
     */
    public void updateNoteContent(
            String noteContent
    ) {
        this.noteContent =
                noteContent;
    }


    // =====================================================
    // 초대 코드
    // =====================================================

    public static String generateInviteCode() {
        return UUID.randomUUID()
                .toString()
                .substring(0, 8)
                .toUpperCase();
    }
}