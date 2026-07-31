package org.example.dto.tour;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AccommodationApiResponseDto {

    private String contentId;
    private String contentTypeId;
    private String title;        // 숙소명
    private String addr1;        // 주소
    private String overview;     // 개요(설명)
    private String firstImage;   // 대표 이미지
    private Double mapX;         // 경도
    private Double mapY;         // 위도

    // detailIntro (숙박 전용)
    private String checkInTime;  // 체크인 시간
    private String checkOutTime; // 체크아웃 시간
    private String roomCount;    // 객실 수
    private String parkingLodging; // 주차 시설
}