package org.example.dto;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class SettlementDto {

    // =========================================================
    // 1. 공동경비 생성 요청
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateGroupRequest {

        // 공동경비 이름
        private String groupName;

        // 목표 금액
        private Long targetAmount;

        // 공동경비 관리자
        // null이면 플래너 OWNER 자동 지정
        private Long managerMemberId;

        // 설명
        private String description;
    }

    // =========================================================
    // 2. 공동경비 수정 요청
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateGroupRequest {

        private String groupName;

        private Long targetAmount;

        private Long managerMemberId;

        private String description;
    }

    // =========================================================
    // 3. 공동경비 납부 확인 요청
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ConfirmContributionRequest {

        // 실제 입금 확인된 총금액
        private Long paidAmount;
    }

    // =========================================================
    // 4. 공동경비 참여자별 납부 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ContributionResponse {

        private Long contributionId;

        private Long memberId;

        private Long userId;

        // 납부 예정 금액
        private Long requiredAmount;

        // 실제 입금 확인된 금액
        private Long paidAmount;

        // PENDING / PARTIAL / COMPLETED
        private String status;

        private LocalDateTime confirmedAt;

        private Long confirmedByMemberId;
    }

    // =========================================================
    // 5. 공동경비 조회 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GroupResponse {

        private Long groupId;

        private Long plannerId;

        private String groupName;

        private String description;

        // 공동경비 관리자
        private Long managerMemberId;

        private Long managerUserId;

        // 목표 금액
        private Long targetAmount;

        // 실제 모인 금액
        private Long collectedAmount;

        // 아직 모이지 않은 금액
        private Long remainingCollectionAmount;

        // 공동경비에서 사용한 금액
        private Long spentAmount;

        // 실제 공동경비 잔액
        private Long balanceAmount;

        // 전체 참여자 수
        private Integer memberCount;

        // 납부 완료 인원
        private Integer completedCount;

        // 참여자별 납부 현황
        private List<ContributionResponse> contributions;

        private LocalDateTime createdAt;

        private LocalDateTime updatedAt;
    }

    // =========================================================
    // 6. 선결제 / 공동경비 지출 등록 요청
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateExpenseRequest {

        // 지출명
        private String title;

        // 지출 금액
        private Long amount;

        // 지출 날짜
        private LocalDate expenseDate;

        // 카테고리
        private String category;

        // 메모
        private String memo;

        // GROUP_FUND / PERSONAL_ADVANCE
        private String expenseType;

        // 선결제자
        // PERSONAL_ADVANCE에서 null이면 OWNER 자동 지정
        private Long payerMemberId;

        // 정산 참여자 목록
        // PERSONAL_ADVANCE에서 사용
        private List<Long> participantMemberIds;
    }

    // =========================================================
    // 7. 지출 수정 요청
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateExpenseRequest {

        private String title;

        private Long amount;

        private LocalDate expenseDate;

        private String category;

        private String memo;

        private String expenseType;

        private Long payerMemberId;

        private List<Long> participantMemberIds;
    }

    // =========================================================
    // 8. 정산 참여자별 부담 금액 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ExpenseShareResponse {

        private Long shareId;

        private Long memberId;

        private Long userId;

        // 개인별 부담 금액
        private Long shareAmount;

        // 선결제자 본인 여부
        private boolean payer;
    }

    // =========================================================
    // 9. 송금 내역 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TransferResponse {

        private Long transferId;

        private Long expenseId;

        // 송금자
        private Long senderMemberId;

        private Long senderUserId;

        // 수취인
        private Long receiverMemberId;

        private Long receiverUserId;

        // 송금 금액
        private Long amount;

        // PENDING / COMPLETED
        private String status;

        private LocalDateTime confirmedAt;

        private Long confirmedByMemberId;

        private LocalDateTime createdAt;
    }

    // =========================================================
    // 10. 지출 상세 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ExpenseResponse {

        private Long expenseId;

        private Long plannerId;

        private String title;

        private Long amount;

        private LocalDate expenseDate;

        private String category;

        private String memo;

        // GROUP_FUND / PERSONAL_ADVANCE
        private String expenseType;

        // 선결제자
        private Long payerMemberId;

        private Long payerUserId;

        // 정산 참여자별 부담금
        private List<ExpenseShareResponse> shares;

        // 송금 내역
        private List<TransferResponse> transfers;

        private LocalDateTime createdAt;

        private LocalDateTime updatedAt;
    }

    // =========================================================
    // 11. 송금 대상 계좌 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReceiverAccountResponse {

        // 수취인
        private Long receiverMemberId;

        private Long receiverUserId;

        // 대표 계좌 정보
        private Long accountId;

        private String bankName;

        // 화면 표시용 마스킹 계좌번호
        private String accountNumber;

        private String accountHolder;
    }

    // =========================================================
    // 12. 정산 대시보드 응답
    // =========================================================

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DashboardResponse {

        private Long plannerId;

        // 공동경비 정보
        // 공동경비가 없으면 null
        private GroupResponse group;

        // 전체 정산 지출
        private List<ExpenseResponse> expenses;

        // 내가 송금해야 하는 내역
        private List<TransferResponse> myOutgoingTransfers;

        // 내가 송금받아야 하는 내역
        private List<TransferResponse> myIncomingTransfers;

        // 내가 아직 송금해야 하는 총금액
        private Long myPendingOutgoingAmount;

        // 내가 아직 송금받아야 하는 총금액
        private Long myPendingIncomingAmount;
    }
}