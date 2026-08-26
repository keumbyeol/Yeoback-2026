package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

// 여행 데이터 표(가계부)의 한 행 — 타임라인 일정과 무관하게 사용자가 직접 적는 지출 항목.
// 날짜/시간 칸은 프론트에서 자유 텍스트로 입력하므로 실제 캘린더 타입이 아니라 문자열로 저장.
@Entity
@Table(name = "planner_expense")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlannerExpense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long expenseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id", nullable = false)
    private Planner planner;

    @Column(name = "expense_date", length = 50)
    private String date;

    @Column(length = 50)
    private String time;

    @Column(length = 255)
    private String place;

    private Long amount;

    // 가계부 화면의 항목별 예산 분류 — "숙소"/"식비"/"교통"/"관광"/"기타" (지정 안 하면 "기타")
    @Column(length = 20)
    private String category;

    @Column(columnDefinition = "TEXT")
    private String memo;

    @Column(name = "item_order")
    private Integer itemOrder;

    // 타임라인/노트에서 "장소 검색해서 추가"로 만들어진 항목이면 그 TravelDetail의 id를 들고 있음
    // (자유 입력으로 직접 만든 지출 항목이면 null) — 일정 쪽에서 지워지면 이 항목도 같이 지움
    @Column(name = "detail_id")
    private Long detailId;

    public void update(String date, String time, String place, Long amount, String category, String memo, Integer itemOrder) {
        this.date = date;
        this.time = time;
        this.place = place;
        this.amount = amount;
        this.category = category;
        this.memo = memo;
        this.itemOrder = itemOrder;
    }

    // 데이터 화면에서 직접 만든 항목에 장소명을 처음 채웠을 때, 그때 새로 만든 연결 일정의
    // id를 붙여줌 (그 이후부턴 이 항목이 그 일정이랑 계속 맞물려 있다는 표시)
    public void linkDetail(Long detailId) {
        this.detailId = detailId;
    }
}
