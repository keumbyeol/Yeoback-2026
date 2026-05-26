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
    @JoinColumn(name = "travel_id", nullable = false)
    private Travel travel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dest_id")
    private Destination destination;

    @Column(name = "day_number")
    private Integer dayNumber;

    @Column(name = "travel_order")
    private Integer travelOrder;

    @Column(columnDefinition = "TEXT")
    private String memo;

    // AI 생성 장소 정보 (Destination DB에 없는 경우)
    @Column(name = "place_name")
    private String placeName;

    @Column(name = "location")
    private String location;

    @Column(name = "admission_fee")
    private String admissionFee;

    @Column(name = "season_tip")
    private String seasonTip;

    @Column(name = "recommend_food")
    private String recommendFood;

    @Column(name = "clothing_guide")
    private String clothingGuide;

    // AI 생성 여부
    @Column(name = "is_ai_generated")
    private boolean isAiGenerated;

    public void update(Integer dayNumber, Integer travelOrder, String memo) {
        this.dayNumber = dayNumber;
        this.travelOrder = travelOrder;
        this.memo = memo;
    }
}
