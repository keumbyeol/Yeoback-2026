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

    // 실제 DB 장소를 참조하는 경우 사용.
    // 자유 입력 일정이면 placeType / placeId 둘 다 null.
    @Column(name = "place_type", length = 20)
    private String placeType;

    @Column(name = "place_id")
    private Long placeId;

    // 자유 입력 일정에서 사용하는 제목/위치.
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

    @Column(name = "custom_tag", length = 20)
    private String customTag;

    @Column(name = "day_number")
    private Integer dayNumber;

    @Column(name = "travel_order")
    private Integer travelOrder;

    @Column(columnDefinition = "TEXT")
    private String memo;

    @Column(name = "time", length = 20)
    private String time;

    /**
     * 사용자가 직접 업로드한 일정 이미지 URL.
     *
     * 기존 Place / Restaurant / Accommodation의 기본 이미지와
     * 구분해서 저장한다.
     *
     * 값이 있으면 PlannerService에서 이 이미지를 최우선으로 사용한다.
     */
    @Column(name = "custom_image_url", length = 1000)
    private String customImageUrl;

    /**
     * 공통 일정의 순서/메모만 수정할 때 사용.
     */
    public void update(
            Integer dayNumber,
            Integer travelOrder,
            String memo
    ) {
        if (dayNumber != null) {
            this.dayNumber = dayNumber;
        }

        if (travelOrder != null) {
            this.travelOrder = travelOrder;
        }

        if (memo != null) {
            this.memo = memo;
        }
    }

    /**
     * Timeline / Data / Note가 함께 사용하는 일정 수정.
     *
     * customImageUrl:
     * - null -> 기존 이미지 유지
     * - ""   -> 사용자가 올린 이미지 제거
     * - URL  -> 해당 이미지로 변경
     */
    public void updateCustom(
            Integer dayNumber,
            Integer travelOrder,
            String memo,
            String customTitle,
            String customLocation,
            String customTag,
            String duration,
            String price,
            String currency,
            String time,
            String customImageUrl
    ) {
        if (dayNumber != null) {
            this.dayNumber = dayNumber;
        }

        if (travelOrder != null) {
            this.travelOrder = travelOrder;
        }

        if (memo != null) {
            this.memo = memo;
        }

        // 자유 입력 일정만 제목/위치 수정 가능
        if (this.placeId == null) {
            if (customTitle != null) {
                this.customTitle = customTitle;
            }

            if (customLocation != null) {
                this.customLocation = customLocation;
            }
        }

        if (customTag != null) {
            this.customTag = customTag;
        }

        if (duration != null) {
            this.duration = duration;
        }

        if (price != null) {
            this.price = price;
        }

        if (currency != null) {
            this.currency = currency;
        }

        if (time != null) {
            this.time = time;
        }

        if (customImageUrl != null) {
            this.customImageUrl =
                    customImageUrl.isBlank()
                            ? null
                            : customImageUrl;
        }
    }
}