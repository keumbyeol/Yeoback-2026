package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.SettlementDto;
import org.example.service.SettlementService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.security.core.Authentication;
import java.util.List;

@RestController
@RequestMapping("/api/planners/{plannerId}/settlement")
@RequiredArgsConstructor
public class SettlementController {

    private final SettlementService settlementService;

    // =========================================================
    // 1. 공동경비 생성
    // =========================================================

    @PostMapping("/group")
    public ResponseEntity<SettlementDto.GroupResponse> createGroup(
            @PathVariable Long plannerId,
            Authentication auth,
            @RequestBody SettlementDto.CreateGroupRequest request
    ) {
        return ResponseEntity.ok(
                settlementService.createGroup(
                        plannerId,
                        auth.getName(),
                        request
                )
        );
    }

    // =========================================================
    // 2. 공동경비 조회
    // =========================================================

    @GetMapping("/group")
    public ResponseEntity<SettlementDto.GroupResponse> getGroup(
            @PathVariable Long plannerId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.getGroup(
                        plannerId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 3. 공동경비 수정
    // =========================================================

    @PutMapping("/group")
    public ResponseEntity<SettlementDto.GroupResponse> updateGroup(
            @PathVariable Long plannerId,
            Authentication auth,
            @RequestBody SettlementDto.UpdateGroupRequest request
    ) {
        return ResponseEntity.ok(
                settlementService.updateGroup(
                        plannerId,
                        auth.getName(),
                        request
                )
        );
    }

    // =========================================================
    // 4. 공동경비 입금 확인
    // 공동경비 관리자만 가능
    // =========================================================

    @PatchMapping("/contributions/{contributionId}/confirm")
    public ResponseEntity<SettlementDto.ContributionResponse> confirmContribution(
            @PathVariable Long plannerId,
            @PathVariable Long contributionId,
            Authentication auth,
            @RequestBody SettlementDto.ConfirmContributionRequest request
    ) {
        return ResponseEntity.ok(
                settlementService.confirmContribution(
                        plannerId,
                        contributionId,
                        auth.getName(),
                        request
                )
        );
    }

    // =========================================================
    // 5. 공동경비 입금 확인 취소
    // 공동경비 관리자만 가능
    // =========================================================

    @PatchMapping("/contributions/{contributionId}/cancel")
    public ResponseEntity<SettlementDto.ContributionResponse> cancelContribution(
            @PathVariable Long plannerId,
            @PathVariable Long contributionId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.cancelContribution(
                        plannerId,
                        contributionId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 6. 공동경비 지출 / 선결제 등록
    // =========================================================

    @PostMapping("/expenses")
    public ResponseEntity<SettlementDto.ExpenseResponse> createExpense(
            @PathVariable Long plannerId,
            Authentication auth,
            @RequestBody SettlementDto.CreateExpenseRequest request
    ) {
        return ResponseEntity.ok(
                settlementService.createExpense(
                        plannerId,
                        auth.getName(),
                        request
                )
        );
    }

    // =========================================================
    // 7. 전체 정산 지출 조회
    // =========================================================

    @GetMapping("/expenses")
    public ResponseEntity<List<SettlementDto.ExpenseResponse>> getExpenses(
            @PathVariable Long plannerId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.getExpenses(
                        plannerId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 8. 특정 정산 지출 상세 조회
    // =========================================================

    @GetMapping("/expenses/{expenseId}")
    public ResponseEntity<SettlementDto.ExpenseResponse> getExpense(
            @PathVariable Long plannerId,
            @PathVariable Long expenseId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.getExpense(
                        plannerId,
                        expenseId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 9. 정산 지출 수정
    // =========================================================

    @PutMapping("/expenses/{expenseId}")
    public ResponseEntity<SettlementDto.ExpenseResponse> updateExpense(
            @PathVariable Long plannerId,
            @PathVariable Long expenseId,
            Authentication auth,
            @RequestBody SettlementDto.UpdateExpenseRequest request
    ) {
        return ResponseEntity.ok(
                settlementService.updateExpense(
                        plannerId,
                        expenseId,
                        auth.getName(),
                        request
                )
        );
    }

    // =========================================================
    // 10. 정산 지출 삭제
    // =========================================================

    @DeleteMapping("/expenses/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable Long plannerId,
            @PathVariable Long expenseId,
            Authentication auth
    ) {
        settlementService.deleteExpense(
                plannerId,
                expenseId,
                auth.getName()
        );

        return ResponseEntity.noContent().build();
    }

    // =========================================================
    // 11. 선결제 송금 수취 계좌 조회
    // 수취인의 대표 계좌 자동 조회
    // =========================================================

    @GetMapping("/transfers/{transferId}/receiver-account")
    public ResponseEntity<SettlementDto.ReceiverAccountResponse> getTransferReceiverAccount(
            @PathVariable Long plannerId,
            @PathVariable Long transferId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.getTransferReceiverAccount(
                        plannerId,
                        transferId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 12. 공동경비 관리자 수취 계좌 조회
    // =========================================================

    @GetMapping("/group/receiver-account")
    public ResponseEntity<SettlementDto.ReceiverAccountResponse> getGroupReceiverAccount(
            @PathVariable Long plannerId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.getGroupReceiverAccount(
                        plannerId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 13. 선결제 송금 완료 확인
    // =========================================================

    @PatchMapping("/transfers/{transferId}/confirm")
    public ResponseEntity<SettlementDto.TransferResponse> confirmTransfer(
            @PathVariable Long plannerId,
            @PathVariable Long transferId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.confirmTransfer(
                        plannerId,
                        transferId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 14. 선결제 송금 완료 확인 취소
    // =========================================================

    @PatchMapping("/transfers/{transferId}/cancel")
    public ResponseEntity<SettlementDto.TransferResponse> cancelTransfer(
            @PathVariable Long plannerId,
            @PathVariable Long transferId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.cancelTransfer(
                        plannerId,
                        transferId,
                        auth.getName()
                )
        );
    }

    // =========================================================
    // 15. 정산 대시보드 조회
    // 공동경비 + 선결제 + 개인별 송금 현황
    // =========================================================

    @GetMapping("/dashboard")
    public ResponseEntity<SettlementDto.DashboardResponse> dashboard(
            @PathVariable Long plannerId,
            Authentication auth
    ) {
        return ResponseEntity.ok(
                settlementService.getDashboard(
                        plannerId,
                        auth.getName()
                )
        );
    }

    // 공동경비 토스 송금 링크
    @GetMapping("/group/toss-link")
    public Map<String, String> getGroupTossLink(
            @PathVariable Long plannerId,
            Authentication authentication
    ) {
        String deepLinkUrl = settlementService.getGroupTossLink(
                plannerId,
                authentication.getName()
        );

        return Map.of("deepLinkUrl", deepLinkUrl);
    }


    // 선결제 정산 토스 송금 링크
    @GetMapping("/transfers/{transferId}/toss-link")
    public Map<String, String> getTransferTossLink(
            @PathVariable Long plannerId,
            @PathVariable Long transferId,
            Authentication authentication
    ) {
        String deepLinkUrl = settlementService.getTransferTossLink(
                plannerId,
                transferId,
                authentication.getName()
        );

        return Map.of("deepLinkUrl", deepLinkUrl);
    }
}
