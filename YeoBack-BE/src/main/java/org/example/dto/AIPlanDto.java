package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

public class AIPlanDto {

    // =====================================================
    // Spring Boot → Python AI
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {

        private String place;

        private int duration;

        private String companions;

        private List<String> themes;

        private String travelIntensity;

        private String budget;
    }


    // =====================================================
    // Python AI → Spring Boot
    // 일정 생성 응답
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {

        private String status;

        private String place;

        private int duration;

        private List<RecommendedPlace> recommendedDetails;

        // Python 에러 메시지
        private String message;
    }


    // =====================================================
    // Python AI → Spring Boot
    // 추천 장소
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedPlace {

        private int dayNumber;

        private int travelOrder;


        // PLACE / RESTAURANT / ACCOMMODATION
        private String placeType;


        // 실제 DB PK
        private Long placeId;


        // DB에서 가져온 실제 장소 정보
        private String title;

        private String location;

        private String imageUrl;


        // AI가 결정하는 일정 정보
        private String duration;

        private String price;

        private String currency;


        // TravelDetail.memo
        private String memo;
    }


    // =====================================================
    // Python AI → Spring Boot
    // 지역 목록 응답
    //
    // {
    //   "status": "success",
    //   "regions": ["강원", "경기", "서울", ...],
    //   "message": null
    // }
    // =====================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegionResponse {

        private String status;

        private List<String> regions;

        private String message;
    }
}