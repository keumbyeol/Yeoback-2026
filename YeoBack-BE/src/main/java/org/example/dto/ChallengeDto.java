package org.example.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

public class ChallengeDto {

    public enum RegionStatus {
        LOCKED,
        REVEALABLE,
        REVEALED
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class SummaryResponse {
        private Long challengeId;
        private String title;
        private String description;
        private String challengeType;
        private Integer targetCount;
        private String badgeImageUrl;
        private String coverImageUrl;
        private long revealedCount;
        private long revealableCount;
        private double progressPercent;
        private boolean completed;
        private LocalDateTime completedAt;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class DetailResponse {
        private Long challengeId;
        private String title;
        private String description;
        private String challengeType;
        private Integer targetCount;
        private String badgeImageUrl;
        private String coverImageUrl;
        private long revealedCount;
        private long revealableCount;
        private double progressPercent;
        private boolean completed;
        private LocalDateTime completedAt;
        private List<RegionResponse> regions;
        private MapTemplateResponse mapTemplate;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class RegionResponse {
        private Long regionId;
        private String regionCode;
        private String regionName;
        private Integer displayOrder;
        private RegionStatus status;
        private LocalDateTime revealedAt;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class RevealResponse {
        private Long challengeId;
        private Long regionId;
        private String regionCode;
        private String regionName;
        private LocalDateTime revealedAt;
        private long revealedCount;
        private double progressPercent;
        private boolean completed;
        private LocalDateTime completedAt;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank
        @Size(max = 100)
        private String title;
        @Size(max = 500)
        private String description;
        @NotBlank
        @Size(max = 30)
        private String challengeType;
        @NotNull
        @Min(1)
        private Integer targetCount;
        @Size(max = 1000)
        private String badgeImageUrl;
        @Size(max = 1000)
        private String coverImageUrl;
        private Long mapTemplateId;
        @Valid
        private List<RegionRequest> regions;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        @NotBlank
        @Size(max = 100)
        private String title;
        @Size(max = 500)
        private String description;
        @NotBlank
        @Size(max = 30)
        private String challengeType;
        @NotNull
        @Min(1)
        private Integer targetCount;
        @Size(max = 1000)
        private String badgeImageUrl;
        @Size(max = 1000)
        private String coverImageUrl;
        private Long mapTemplateId;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegionRequest {
        @NotBlank
        @Size(max = 30)
        private String regionCode;
        @NotBlank
        @Size(max = 100)
        private String regionName;
        private Integer displayOrder;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActiveRequest {
        @NotNull
        private Boolean active;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class AdminResponse {
        private Long challengeId;
        private String title;
        private String description;
        private String challengeType;
        private Integer targetCount;
        private String badgeImageUrl;
        private String coverImageUrl;
        private Long mapTemplateId;
        private boolean active;
        private int regionCount;
        private List<AdminRegionResponse> regions;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class AdminRegionResponse {
        private Long regionId;
        private String regionCode;
        private String regionName;
        private Integer displayOrder;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class MapTemplateResponse {
        private Long mapTemplateId;
        private String name;
        private String backgroundImageUrl;
        private String viewBox;
        private List<MapRegionResponse> regions;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class MapRegionResponse {
        private Long mapRegionId;
        private String regionCode;
        private String regionName;
        private String svgPath;
        private String illustrationImageUrl;
        private String fillColor;
        private Integer displayOrder;
    }
}
