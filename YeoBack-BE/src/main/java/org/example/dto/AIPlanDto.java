package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

public class AIPlanDto {

    // Spring Boot → Python AI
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

    // Python AI → Spring Boot
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private String status;
        private String place;
        private int duration;
        private List<RecommendedPlace> recommendedDetails;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedPlace {

        private int dayNumber;
        private int travelOrder;

        // PLACE / RESTAURANT / ACCOMMODATION
        private String placeType;

        // 해당 테이블의 PK
        private Long placeId;

        // TimelineCard 표시용
        private String title;
        private String location;
        private String imageUrl;

        // AI가 생성
        private String duration;
        private String price;
        private String currency;

        // TravelDetail.memo
        private String memo;
    }
}