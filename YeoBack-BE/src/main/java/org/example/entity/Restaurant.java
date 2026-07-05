package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "restaurants")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long resId;

    @Column(name = "res_name", nullable = false)
    private String resName;

    @Column(length = 50)
    private String category;

    private Double rating;

    @Column(length = 255)
    private String address;

    private Double latitude;

    private Double longitude;

    @Column(name = "is_liked")
    @Builder.Default
    private Boolean isLiked = false;

    @Column(name = "price_range", length = 20)
    private String priceRange;

    // 외부 API(Google Places) 원본 place_id, 중복 저장 방지용
    @Column(name = "external_place_id", unique = true, length = 255)
    private String externalPlaceId;

    public void updateLike(Boolean isLiked) {
        this.isLiked = isLiked;
    }
}
