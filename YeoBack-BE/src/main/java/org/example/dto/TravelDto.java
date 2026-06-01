package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

public class TravelDto {

    // 여행 생성 요청
    @Getter
    @NoArgsConstructor
    public static class CreateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
    }

    // 여행 수정 요청
    @Getter
    @NoArgsConstructor
    public static class UpdateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
    }

    // 여행 응답
    @Getter
    @AllArgsConstructor
    public static class TravelResponse {
        private Long travelId;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private String inviteCode;
        private String ownerNickname;
    }

    // 일행 초대 요청
    @Getter
    @NoArgsConstructor
    public static class JoinRequest {
        private String inviteCode;
    }

    // 일행 정보 응답
    @Getter
    @AllArgsConstructor
    public static class MemberResponse {
        private Long groupId;
        private String loginId;
        private String nickname;
        private boolean isOwner;
    }

    // 일정 상세 추가 요청
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AddDetailRequest {
        private Long destId;
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
    }

    // 일정 상세 수정 요청
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateDetailRequest {
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
    }

    // 일정 상세 응답
    @Getter
    @AllArgsConstructor
    public static class DetailResponse {
        private Long detailId;
        private Long destId;
        private String destName;
        private String destAddress;
        private Double latitude;
        private Double longitude;
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
    }

    // 여행 전체 조회 응답 (일정 + 일행 포함)
    @Getter
    @AllArgsConstructor
    public static class TravelDetailResponse {
        private Long travelId;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private String inviteCode;
        private String ownerNickname;
        private List<DetailResponse> details;
        private List<MemberResponse> members;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiPlanRequest {
        private String region;
        private Integer totalDays;
        private List<String> styles;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiPlaceDetail {
        private Integer dayNumber;
        private Integer travelOrder;
        private String placeName;
        private String location;
        private String admissionFee;
        private String seasonTip;
        private String recommendFood;
        private String clothingGuide;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiPlanResponse {
        private String status;
        private String region;
        private Integer totalDays;
        private List<AiPlaceDetail> recommendedDetails;
    }

    // AI 일정 상세 응답
    @Getter
    @AllArgsConstructor
    public static class AiDetailResponse {
        private Long detailId;
        private Integer dayNumber;
        private Integer travelOrder;
        private String placeName;
        private String location;
        private String admissionFee;
        private String seasonTip;
        private String recommendFood;
        private String clothingGuide;
    }
}
