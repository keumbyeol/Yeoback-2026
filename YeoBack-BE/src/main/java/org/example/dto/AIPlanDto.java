package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

public class AIPlanDto {

    // Spring Boot -> Python: 여행 장소, 기간, 테마만 전달
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        private String place;
        private int duration;
        private List<String> themes;
    }

    // Python AI -> Spring Boot: 일정 생성 응답
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private String status;
        private String place;
        private int duration;
        private List<RecommendedPlace> recommendedDetails;
        private String message;
    }

    // 실제 장소 정보 + AI가 생성한 일정 정보
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedPlace {
        private int dayNumber;
        private int travelOrder;
        // PLACE / RESTAURANT / ACCOMMODATION
        private String placeType;
        private Long placeId;
        private String title;
        private String location;
        private String imageUrl;
        private String duration;
        private String price;
        private String currency;
        private String memo;
    }

    // Python AI -> Spring Boot: 지역 목록 응답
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
