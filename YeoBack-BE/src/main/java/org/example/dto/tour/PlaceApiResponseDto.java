package org.example.dto.tour;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
public class PlaceApiResponseDto {

    private String contentId;
    private String contentTypeId;
    private String title;        // 장소명
    private String addr1;        // 주소
    private String overview;     // 개요(설명)
    private String firstImage;   // 대표 이미지
    private Double mapX;         // 경도
    private Double mapY;         // 위도

    // detailIntro (관광지 계열)
    private String useTime;      // 이용시간
    private String restDate;     // 쉬는날
    private String parking;      // 주차 시설
}