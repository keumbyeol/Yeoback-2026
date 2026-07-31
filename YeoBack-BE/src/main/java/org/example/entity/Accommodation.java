package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "accommodations")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Accommodation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long accId;

    @Column(name = "acc_name", nullable = false)
    private String accName;

    @Column(length = 50)
    private String category;

    @Column(length = 255)
    private String address;

    private Double latitude;

    private Double longitude;

    @Column(name = "place_image_url", length = 500)
    private String placeImageUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    // TourAPI 소개정보(detailIntro) - 부가 설명이 붙어 길게 오는 경우가 있어 넉넉하게 잡음
    @Column(name = "check_in", length = 255)
    private String checkIn;

    @Column(name = "check_out", length = 255)
    private String checkOut;

    // TourAPI contentId, 중복 저장 방지용
    @Column(name = "external_place_id", unique = true, length = 255)
    private String externalPlaceId;

    // TourAPI contentTypeId (숙박=32)
    @Column(name = "content_type_id", length = 10)
    private String contentTypeId;
}