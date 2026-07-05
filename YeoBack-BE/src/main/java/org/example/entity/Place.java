package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "places")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Place {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long placeId;

    @Column(name = "place_name", nullable = false)
    private String placeName;

    @Column(length = 255)
    private String address;

    private Double latitude;

    private Double longitude;

    @Column(length = 50)
    private String category;

    @Column(name = "is_liked")
    @Builder.Default
    private Boolean isLiked = false;

    @Column(columnDefinition = "TEXT")
    private String description;

    // 외부 API(Google Places) 원본 place_id, 중복 저장 방지용
    @Column(name = "external_place_id", unique = true, length = 255)
    private String externalPlaceId;

    public void updateLike(Boolean isLiked) {
        this.isLiked = isLiked;
    }
}
