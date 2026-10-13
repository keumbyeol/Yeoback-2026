
package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

public class AdminTravelContentDto {

    @Getter
    @Builder
    @AllArgsConstructor
    public static class Item {
        private String type;
        private Long id;
        private String name;
        private String address;
        private String category;
        private String imageUrl;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class PageResponse {
        private List<Item> content;
        private long totalElements;
        private int page;
        private int size;
        private int totalPages;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class DetailResponse {
        private String type;
        private Long id;
        private String name;
        private String address;
        private String category;
        private String description;
        private String imageUrl;
        private Double latitude;
        private Double longitude;
        private String externalPlaceId;
        private String contentTypeId;
        private String signatureMenu;
        private String checkIn;
        private String checkOut;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        private String name;
        private String address;
        private String category;
        private String description;
        private String imageUrl;
        private Double latitude;
        private Double longitude;
        private String signatureMenu;
        private String checkIn;
        private String checkOut;
    }
}
