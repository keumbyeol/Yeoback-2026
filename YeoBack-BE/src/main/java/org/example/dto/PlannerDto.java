package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

public class PlannerDto {

    @Getter
    @NoArgsConstructor
    public static class CreateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
    }

    @Getter
    @NoArgsConstructor
    public static class UpdateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
    }

    @Getter
    @AllArgsConstructor
    public static class PlannerResponse {
        private Long plannerId;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private String inviteCode;
        private String ownerNickname;
    }

    @Getter
    @NoArgsConstructor
    public static class JoinRequest {
        private String inviteCode;
    }

    @Getter
    @AllArgsConstructor
    public static class MemberResponse {
        private Long memberId;
        private String email;
        private String nickname;
        private String role;
    }

    @Getter
    @NoArgsConstructor
    public static class AddDetailRequest {
        private String placeType; // "PLACE" / "RESTAURANT" / "ACCOMMODATION"
        private Long placeId;
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
    }

    @Getter
    @NoArgsConstructor
    public static class UpdateDetailRequest {
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
    }

    @Getter
    @AllArgsConstructor
    public static class DetailResponse {
        private Long detailId;
        private String placeType;
        private Long placeId;
        private String placeName;
        private String placeAddress;
        private Double latitude;
        private Double longitude;
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
    }

    @Getter
    @AllArgsConstructor
    public static class PlannerDetailResponse {
        private Long plannerId;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private String inviteCode;
        private String ownerNickname;
        private List<DetailResponse> details;
        private List<MemberResponse> members;
    }
}