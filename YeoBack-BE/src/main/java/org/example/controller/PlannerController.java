
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.PlannerDto;
import org.example.dto.PlannerShareDto;
import org.example.service.PlannerService;
import org.example.service.PlannerShareService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planners")
@RequiredArgsConstructor
public class PlannerController {

    private final PlannerService plannerService;
    private final PlannerShareService plannerShareService;
    private final JwtUtil jwtUtil;

    private String getEmail(String authHeader) {
        String token = authHeader.substring(7);
        return jwtUtil.extractEmail(token);
    }

    // =========================================================
    // Planner
    // =========================================================

    @PostMapping
    public ResponseEntity<PlannerDto.PlannerResponse> createPlanner(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody PlannerDto.CreateRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.createPlanner(
                        getEmail(authHeader),
                        request
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<PlannerDto.PlannerResponse>> getMyPlanners(
            @RequestHeader("Authorization") String authHeader
    ) {
        return ResponseEntity.ok(
                plannerService.getMyPlanners(getEmail(authHeader))
        );
    }

    @GetMapping("/shared")
    public ResponseEntity<List<PlannerDto.PlannerResponse>> getSharedPlanners() {
        return ResponseEntity.ok(
                plannerService.getSharedPlanners()
        );
    }

    @PostMapping("/{plannerId}/copy")
    public ResponseEntity<PlannerDto.PlannerResponse> copyPlanner(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId
    ) {
        return ResponseEntity.ok(
                plannerService.copyPlannerAsTemplate(
                        getEmail(authHeader),
                        plannerId
                )
        );
    }

    @GetMapping("/{plannerId}")
    public ResponseEntity<PlannerDto.PlannerDetailResponse> getPlanner(
            @PathVariable Long plannerId
    ) {
        return ResponseEntity.ok(
                plannerService.getPlanner(plannerId)
        );
    }

    @PutMapping("/{plannerId}")
    public ResponseEntity<PlannerDto.PlannerResponse> updatePlanner(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.UpdateRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updatePlanner(
                        plannerId,
                        getEmail(authHeader),
                        request
                )
        );
    }

    @DeleteMapping("/{plannerId}")
    public ResponseEntity<String> deletePlanner(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId
    ) {
        plannerService.deletePlanner(
                plannerId,
                getEmail(authHeader)
        );

        return ResponseEntity.ok("플래너가 삭제되었습니다.");
    }

    // =========================================================
    // Note
    // =========================================================

    @PutMapping("/{plannerId}/note")
    public ResponseEntity<PlannerDto.NoteResponse> updateNote(
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.UpdateNoteRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updateNote(plannerId, request)
        );
    }

    // =========================================================
    // Shared TravelDetail
    // =========================================================

    @PostMapping("/{plannerId}/details")
    public ResponseEntity<PlannerDto.DetailResponse> addDetail(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.AddDetailRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.addDetail(
                        plannerId,
                        getEmail(authHeader),
                        request
                )
        );
    }

    @PutMapping("/details/{detailId}")
    public ResponseEntity<PlannerDto.DetailResponse> updateDetail(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long detailId,
            @RequestBody PlannerDto.UpdateDetailRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updateDetail(
                        detailId,
                        getEmail(authHeader),
                        request
                )
        );
    }

    @DeleteMapping("/details/{detailId}")
    public ResponseEntity<String> deleteDetail(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long detailId
    ) {
        plannerService.deleteDetail(
                detailId,
                getEmail(authHeader)
        );

        return ResponseEntity.ok("일정이 삭제되었습니다.");
    }

    // =========================================================
    // Independent Expense
    // =========================================================

    @PostMapping("/{plannerId}/expenses")
    public ResponseEntity<PlannerDto.ExpenseResponse> addExpense(
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.AddExpenseRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.addExpense(plannerId, request)
        );
    }

    @PutMapping("/expenses/{expenseId}")
    public ResponseEntity<PlannerDto.ExpenseResponse> updateExpense(
            @PathVariable Long expenseId,
            @RequestBody PlannerDto.UpdateExpenseRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updateExpense(expenseId, request)
        );
    }

    @DeleteMapping("/expenses/{expenseId}")
    public ResponseEntity<String> deleteExpense(
            @PathVariable Long expenseId
    ) {
        plannerService.deleteExpense(expenseId);
        return ResponseEntity.ok("지출 항목이 삭제되었습니다.");
    }

    // =========================================================
    // 여행 공유 및 불러오기
    // =========================================================

    // 공유 링크 생성
    @PostMapping("/{plannerId}/share")
    public ResponseEntity<PlannerShareDto.ShareResponse> createShare(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId
    ) {
        return ResponseEntity.ok(
                plannerShareService.createShare(
                        plannerId,
                        getEmail(authHeader)
                )
        );
    }

    // 공유된 여행 읽기 전용 미리보기
    @GetMapping("/share/{shareToken}")
    public ResponseEntity<PlannerShareDto.PreviewResponse> previewShare(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable String shareToken
    ) {
        getEmail(authHeader);

        return ResponseEntity.ok(
                plannerShareService.getPreview(shareToken)
        );
    }

    // 공유된 여행을 내 플래너에 복사
    @PostMapping("/share/{shareToken}/import")
    public ResponseEntity<PlannerDto.PlannerResponse> importShare(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable String shareToken
    ) {
        return ResponseEntity.ok(
                plannerShareService.importPlanner(
                        shareToken,
                        getEmail(authHeader)
                )
        );
    }

    // 공유 링크 비활성화
    @DeleteMapping("/{plannerId}/share")
    public ResponseEntity<String> revokeShare(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId
    ) {
        plannerShareService.revokeShare(
                plannerId,
                getEmail(authHeader)
        );

        return ResponseEntity.ok("공유 링크가 비활성화되었습니다.");
    }
}
