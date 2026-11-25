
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

    @Column(length = 255)
    private String address;

    private Double latitude;

    private Double longitude;

    @Column(name = "place_image_url", length = 500)
    private String placeImageUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    // TourAPI 소개정보(detailIntro)의 대표메뉴
    @Column(name = "signature_menu", length = 255)
    private String signatureMenu;

    // TourAPI contentId, 중복 저장 방지용
    @Column(
            name = "external_place_id",
            unique = true,
            length = 255
    )
    private String externalPlaceId;

    // TourAPI contentTypeId (음식점=39)
    @Column(name = "content_type_id", length = 10)
    private String contentTypeId;

    // 기존 식당 카테고리 수정
    public void updateCategory(String category) {
        this.category = category;
    }
}
