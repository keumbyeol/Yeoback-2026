package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

public class SearchDto {

    @Getter
    @AllArgsConstructor
    public static class Response {
        private String type; // PLACE, RESTAURANT, ACCOMMODATION
        private Long id;      // 각 테이블의 PK (place_id, restaurant_id, accommodation_id)
        private String name;
        private String category;
        private String address;
        private Double latitude;
        private Double longitude;
        private String imageUrl;
    }
}