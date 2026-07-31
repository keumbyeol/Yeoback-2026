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

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "place_image_url", length = 500)
    private String placeImageUrl;

    // TourAPI contentId, 중복 저장 방지용
    @Column(name = "external_place_id", unique = true, length = 255)
    private String externalPlaceId;

    // TourAPI contentTypeId (관광지=12, 문화시설=14, 행사/공연/축제=15, 레포츠=28, 여행코스=25 등 - Place는 관광지 계열만 저장)
    @Column(name = "content_type_id", length = 10)
    private String contentTypeId;
}