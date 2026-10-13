package org.example.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

public class MapTemplateDto {

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        private String name;
        private String description;
        private String backgroundImageUrl;
        private String viewBox;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        private String name;
        private String description;
        private String backgroundImageUrl;
        private String viewBox;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegionRequest {
        private String regionCode;
        private String regionName;
        private String svgPath;
        private String illustrationImageUrl;
        private String fillColor;
        private Integer displayOrder;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class RegionResponse {
        private Long mapRegionId;
        private String regionCode;
        private String regionName;
        private String svgPath;
        private String illustrationImageUrl;
        private String fillColor;
        private Integer displayOrder;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class ListResponse {
        private Long mapTemplateId;
        private String name;
        private String description;
        private String backgroundImageUrl;
        private String viewBox;
        private int regionCount;
        private LocalDateTime createdAt;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class DetailResponse {
        private Long mapTemplateId;
        private String name;
        private String description;
        private String backgroundImageUrl;
        private String viewBox;
        private int regionCount;
        private LocalDateTime createdAt;
        private List<RegionResponse> regions;
    }
}