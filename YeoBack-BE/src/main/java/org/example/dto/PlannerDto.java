package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

public class PlannerDto {
    @Getter @NoArgsConstructor
    public static class CreateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private Long totalBudget;
        private String coverImageUrl;
        private List<String> themes;
        private String companionType;
    }

    @Getter @NoArgsConstructor
    public static class UpdateRequest {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private Long totalBudget;
        private String coverImageUrl;
        // null: 기존 유지, []: 모두 제거
        private List<String> themes;
        // null: 기존 유지, 빈 문자열: 제거
        private String companionType;
    }

    @Getter @AllArgsConstructor
    public static class PlannerResponse {
        private Long plannerId;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private String inviteCode;
        private String ownerNickname;
        private Long totalBudget;
        private String coverImageUrl;
        private String region;
        private List<String> themes;
        private String companionType;
    }

    @Getter @NoArgsConstructor
    public static class UpdateNoteRequest {
        private String noteContent;
    }
    @Getter @AllArgsConstructor
    public static class NoteResponse {
        private Long plannerId;
        private String noteContent;
    }
    @Getter @NoArgsConstructor
    public static class JoinRequest {
        private String inviteCode;
    }
    @Getter @AllArgsConstructor
    public static class MemberResponse {
        private Long memberId;
        private String email;
        private String nickname;
        private String role;
    }
    @Getter @NoArgsConstructor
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
        private String customImageUrl;
    }
    @Getter @NoArgsConstructor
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
        private String customImageUrl;
    }
    @Getter @AllArgsConstructor
    public static class DetailResponse {
        private Long detailId;
        private String placeType;
        private Long placeId;
        private String placeName;
        private String placeAddress;
        private Double latitude;
        private Double longitude;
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
    @Getter @AllArgsConstructor
    public static class PlannerDetailResponse {
        private Long plannerId;
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean shared;
        private String inviteCode;
        private String ownerNickname;
        private Long totalBudget;
        private String coverImageUrl;
        private String region;
        private List<String> themes;
        private String companionType;
        private String noteContent;
        private List<DetailResponse> details;
        private List<MemberResponse> members;
        private List<ExpenseResponse> expenses;
    }
    @Getter @NoArgsConstructor
    public static class AddExpenseRequest {
        private String date;
        private String time;
        private String place;
        private Long amount;
        private String category;
        private String memo;
        private Integer itemOrder;
    }
    @Getter @NoArgsConstructor
    public static class UpdateExpenseRequest {
        private String date;
        private String time;
        private String place;
        private Long amount;
        private String category;
        private String memo;
        private Integer itemOrder;
    }
    @Getter @AllArgsConstructor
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
