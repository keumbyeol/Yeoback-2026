package org.example.dto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
public class ChallengeDto {
    public enum RegionStatus {LOCKED,REVEALABLE,REVEALED}
    public enum SubmissionStatus {PENDING,APPROVED,REJECTED}
    @Getter @Builder @AllArgsConstructor public static class SummaryResponse {
        private Long challengeId; private String title,description,challengeType; private Integer targetCount;
        private String badgeImageUrl,coverImageUrl; private long revealedCount,revealableCount; private double progressPercent;
        private boolean completed; private LocalDateTime completedAt;
    }
    @Getter @Builder @AllArgsConstructor public static class DetailResponse {
        private Long challengeId; private String title,description,challengeType; private Integer targetCount;
        private String badgeImageUrl,coverImageUrl; private long revealedCount,revealableCount; private double progressPercent;
        private boolean completed; private LocalDateTime completedAt;
        private List<RegionResponse> regions; private MapTemplateResponse mapTemplate;
        private List<ItemResponse> items;
    }
    @Getter @Builder @AllArgsConstructor public static class RegionResponse {
        private Long regionId; private String regionCode,regionName; private Integer displayOrder;
        private RegionStatus status; private LocalDateTime revealedAt;
    }
    @Getter @Builder @AllArgsConstructor public static class RevealResponse {
        private Long challengeId,regionId; private String regionCode,regionName; private LocalDateTime revealedAt;
        private long revealedCount; private double progressPercent; private boolean completed; private LocalDateTime completedAt;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class CreateRequest {
        @NotBlank @Size(max=100) private String title;
        @Size(max=500) private String description;
        @NotBlank @Size(max=30) private String challengeType;
        @NotNull @Min(1) private Integer targetCount;
        @Size(max=1000) private String badgeImageUrl;
        @Size(max=1000) private String coverImageUrl;
        private Long mapTemplateId;
        @Valid private List<RegionRequest> regions;
        @Valid private List<ItemRequest> items;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class UpdateRequest {
        @NotBlank @Size(max=100) private String title;
        @Size(max=500) private String description;
        @NotBlank @Size(max=30) private String challengeType;
        @NotNull @Min(1) private Integer targetCount;
        @Size(max=1000) private String badgeImageUrl;
        @Size(max=1000) private String coverImageUrl;
        private Long mapTemplateId;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class RegionRequest {
        @NotBlank @Size(max=30) private String regionCode;
        @NotBlank @Size(max=100) private String regionName;
        private Integer displayOrder;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class ItemRequest {
        @NotBlank @Size(max=60) private String itemCode;
        @NotBlank @Size(max=100) private String itemName;
        @Size(max=500) private String description;
        @Size(max=1000) private String imageUrl;
        @Size(max=500) private String verificationGuide;
        private Integer displayOrder;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class PhotoSubmitRequest {
        @NotBlank @Size(max=1000) private String imageUrl;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class RejectRequest {
        @NotBlank @Size(max=500) private String reason;
    }
    @Getter @NoArgsConstructor @AllArgsConstructor public static class ActiveRequest {
        @NotNull private Boolean active;
    }
    @Getter @Builder @AllArgsConstructor public static class AdminResponse {
        private Long challengeId; private String title,description,challengeType; private Integer targetCount;
        private String badgeImageUrl,coverImageUrl; private Long mapTemplateId; private boolean active;
        private int regionCount; private List<AdminRegionResponse> regions;
        private int itemCount; private List<AdminItemResponse> items;
    }
    @Getter @Builder @AllArgsConstructor public static class AdminRegionResponse {
        private Long regionId; private String regionCode,regionName; private Integer displayOrder;
    }
    @Getter @Builder @AllArgsConstructor public static class AdminItemResponse {
        private Long itemId; private String itemCode,itemName,description,imageUrl,verificationGuide; private Integer displayOrder;
    }
    @Getter @Builder @AllArgsConstructor public static class ItemResponse {
        private Long itemId; private String itemCode,itemName,description,imageUrl,verificationGuide;
        private Integer displayOrder; private String status; private Long submissionId; private String submittedImageUrl;
        private String rejectionReason; private LocalDateTime submittedAt,reviewedAt;
    }
    @Getter @Builder @AllArgsConstructor public static class SubmissionResponse {
        private Long submissionId,challengeId,itemId,userId; private String itemName,imageUrl,status,rejectionReason;
        private LocalDateTime submittedAt,reviewedAt;
    }
    @Getter @Builder @AllArgsConstructor public static class MapTemplateResponse {
        private Long mapTemplateId; private String name,backgroundImageUrl,viewBox; private List<MapRegionResponse> regions;
    }
    @Getter @Builder @AllArgsConstructor public static class MapRegionResponse {
        private Long mapRegionId; private String regionCode,regionName,svgPath,illustrationImageUrl,fillColor; private Integer displayOrder;
    }
}
