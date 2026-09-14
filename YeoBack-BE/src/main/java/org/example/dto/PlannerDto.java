package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

public class PlannerDto {

    // -------------------------------------------------------------------------
    // Planner
    // -------------------------------------------------------------------------

    @Getter
    @NoArgsConstructor
    public static class CreateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private Long totalBudget;
    }

    @Getter
    @NoArgsConstructor
    public static class UpdateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private Long totalBudget;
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
        private Long totalBudget;
    }

    // -------------------------------------------------------------------------
    // Note
    // -------------------------------------------------------------------------

    @Getter
    @NoArgsConstructor
    public static class UpdateNoteRequest {
        private String noteContent;
    }

    @Getter
    @AllArgsConstructor
    public static class NoteResponse {
        private Long plannerId;
        private String noteContent;
    }

    // -------------------------------------------------------------------------
    // Sharing / Member
    // -------------------------------------------------------------------------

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

    // -------------------------------------------------------------------------
    // Shared TravelDetail
    // -------------------------------------------------------------------------

    @Getter
    @NoArgsConstructor
    public static class AddDetailRequest {

        private String placeType;
        private Long placeId;

        private String customTitle;
        private String customLocation;

        private String customTag;

        private String duration;
        private String price;
        private String currency;

        private Integer dayNumber;
        private Integer travelOrder;

        private String memo;
        private String time;

        /**
         * 사용자가 직접 업로드한 이미지 URL.
         */
        private String customImageUrl;
    }

    @Getter
    @NoArgsConstructor
    public static class UpdateDetailRequest {

        private Integer dayNumber;
        private Integer travelOrder;

        private String memo;

        private String customTitle;
        private String customLocation;

        private String customTag;

        private String duration;
        private String price;
        private String currency;

        private String time;

        /**
         * null -> 기존 사용자 이미지 유지
         * ""   -> 사용자 이미지 제거
         * URL  -> 사용자 이미지 변경
         */
        private String customImageUrl;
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

        /**
         * 프론트가 실제 표시할 최종 이미지.
         *
         * 사용자 업로드 이미지가 있으면 그것을 반환하고,
         * 없으면 기존 장소 DB 이미지를 반환한다.
         */
        private String imageUrl;

        private String customTag;

        private String duration;
        private String time;

        private String price;
        private String currency;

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

        private Long totalBudget;

        private String noteContent;

        private List<DetailResponse> details;

        private List<MemberResponse> members;

        private List<ExpenseResponse> expenses;
    }

    // -------------------------------------------------------------------------
    // Independent Expense
    // -------------------------------------------------------------------------

    @Getter
    @NoArgsConstructor
    public static class AddExpenseRequest {

        private String date;
        private String time;

        private String place;

        private Long amount;

        private String category;

        private String memo;

        private Integer itemOrder;
    }

    @Getter
    @NoArgsConstructor
    public static class UpdateExpenseRequest {

        private String date;
        private String time;

        private String place;

        private Long amount;

        private String category;

        private String memo;

        private Integer itemOrder;
    }

    @Getter
    @AllArgsConstructor
    public static class ExpenseResponse {

        private Long expenseId;

        private String date;
        private String time;

        private String place;

        private Long amount;

        private String category;

        private String memo;

        private Integer itemOrder;
    }
}