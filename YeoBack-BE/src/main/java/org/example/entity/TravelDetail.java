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
    @JoinColumn(name = "dest_id", nullable = false)
    private Destination destination;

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
