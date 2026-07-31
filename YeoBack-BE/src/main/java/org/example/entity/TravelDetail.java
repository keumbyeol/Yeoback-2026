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

    // Destination 참조 대신, 어느 타입의 몇 번인지를 직접 저장
    @Column(name = "place_type", nullable = false, length = 20)
    private String placeType; // "PLACE" / "RESTAURANT" / "ACCOMMODATION"

    @Column(name = "place_id", nullable = false)
    private Long placeId; // Place/Restaurant/Accommodation 각 테이블의 PK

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
}