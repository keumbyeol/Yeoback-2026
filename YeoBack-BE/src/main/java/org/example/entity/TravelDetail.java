package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "travel_detail")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TravelDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long detailId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id", nullable = false)
    private Planner planner;

    // Destination 참조 대신, 어느 타입의 몇 번인지를 직접 저장.
    // placeId가 null이면 실제 DB 장소가 아니라 사용자가 자유입력한 항목(customTitle 등)임.
    @Column(name = "place_type", length = 20)
    private String placeType; // "PLACE" / "RESTAURANT" / "ACCOMMODATION" / null(자유입력)

    @Column(name = "place_id")
    private Long placeId; // Place/Restaurant/Accommodation 각 테이블의 PK, 자유입력이면 null

    // 아래 5개는 placeId가 null인 자유입력 항목에만 씀 (실제 장소면 각 테이블에서 조회)
    @Column(name = "custom_title", length = 255)
    private String customTitle;

    @Column(name = "custom_location", length = 255)
    private String customLocation;

    @Column(name = "duration", length = 50)
    private String duration;

    @Column(name = "price", length = 50)
    private String price;

    @Column(name = "currency", length = 10)
    private String currency;

    // 자유입력 항목의 카테고리 태그 — "교통"/"식당"/"숙소" 등 (placeType과 별개로, 실제
    // DB 조회 없이 프론트가 사용자 선택 그대로 보여주는 값)
    @Column(name = "custom_tag", length = 20)
    private String customTag;

    @Column(name = "day_number")
    private Integer dayNumber;

    @Column(name = "travel_order")
    private Integer travelOrder;

    @Column(columnDefinition = "TEXT")
    private String memo;

    public void update(Integer dayNumber, Integer travelOrder, String memo) {
        this.dayNumber = dayNumber;
        this.travelOrder = travelOrder;
        this.memo = memo;
    }

    public void updateCustom(Integer dayNumber, Integer travelOrder, String memo,
                              String customTitle, String customLocation, String customTag,
                              String duration, String price, String currency) {
        this.dayNumber = dayNumber;
        this.travelOrder = travelOrder;
        this.memo = memo;
        this.customTitle = customTitle;
        this.customLocation = customLocation;
        this.customTag = customTag;
        this.duration = duration;
        this.price = price;
        this.currency = currency;
    }
}