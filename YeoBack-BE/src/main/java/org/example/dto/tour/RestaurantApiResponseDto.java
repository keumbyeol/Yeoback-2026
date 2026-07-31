package org.example.dto.tour;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class RestaurantApiResponseDto {

    private String contentId;
    private String contentTypeId;
    private String title;         // 식당명
    private String addr1;         // 주소
    private String overview;      // 개요(설명)
    private String firstImage;    // 대표 이미지
    private Double mapX;          // 경도
    private Double mapY;          // 위도

    // detailIntro (음식점 전용)
    private String firstMenu;     // 대표메뉴
    private String treatMenu;     // 취급메뉴
    private String openTime;      // 영업시간
    private String restDateFood;  // 쉬는날
    private String packing;       // 포장 가능 여부
}