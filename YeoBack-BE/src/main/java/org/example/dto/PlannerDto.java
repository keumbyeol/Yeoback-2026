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
        private String placeType; // "PLACE" / "RESTAURANT" / "ACCOMMODATION" — 자유입력이면 null
        private Long placeId; // 자유입력이면 null
        // placeId가 null일 때만 씀 (실제 DB 장소가 아닌 사용자가 직접 입력한 항목)
        private String customTitle;
        private String customLocation;
        private String customTag; // "교통"/"식당"/"숙소" 등, 자유입력 항목의 카테고리
        private String duration;
        private String price;
        private String currency;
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
        // 자유입력 항목일 때만 의미 있음 (실제 DB 장소면 무시됨)
        private String customTitle;
        private String customLocation;
        private String customTag;
        private String duration;
        private String price;
        private String currency;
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
        private String imageUrl;
        private String customTag;
        private String duration;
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
        private List<DetailResponse> details;
        private List<MemberResponse> members;
        private List<ExpenseResponse> expenses;
    }

    // 여행 데이터 표(가계부) — 타임라인 일정과 무관한 자유 입력 행.
    // date/time은 프론트에서 자유 텍스트로 받으므로 문자열 그대로 저장.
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