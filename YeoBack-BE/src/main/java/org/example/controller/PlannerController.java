package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.PlannerDto;
import org.example.service.PlannerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planners")
@RequiredArgsConstructor
public class PlannerController {

    private final PlannerService plannerService;
    private final JwtUtil jwtUtil;

    private String getEmail(String authHeader) {
        String token = authHeader.substring(7);
        return jwtUtil.extractEmail(token);
    }

    // -------------------------------------------------------------------------
    // Planner
    // -------------------------------------------------------------------------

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
                plannerService.getMyPlanners(
                        getEmail(authHeader)
                )
        );
    }

    @GetMapping("/joined")
    public ResponseEntity<List<PlannerDto.PlannerResponse>> getJoinedPlanners(
            @RequestHeader("Authorization") String authHeader
    ) {
        return ResponseEntity.ok(
                plannerService.getJoinedPlanners(
                        getEmail(authHeader)
                )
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

    /**
     * Timeline / Data / Note가 같은 plannerId를 기준으로
     * 동일한 플래너 데이터를 조회한다.
     *
     * Note는 여기서 noteContent + details를 같이 받아서
     * 자유 텍스트와 장소 카드를 함께 렌더링할 수 있다.
     */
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

    // -------------------------------------------------------------------------
    // Note
    // -------------------------------------------------------------------------

    /**
     * Note 자동저장 API.
     *
     * 프론트에서 debounce 후 호출하면 된다.
     * noteContent는 plain text / JSON 문자열 모두 저장 가능하다.
     */
    @PutMapping("/{plannerId}/note")
    public ResponseEntity<PlannerDto.NoteResponse> updateNote(
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.UpdateNoteRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updateNote(
                        plannerId,
                        request
                )
        );
    }

    // -------------------------------------------------------------------------
    // Member / sharing
    // -------------------------------------------------------------------------

    @PostMapping("/join")
    public ResponseEntity<PlannerDto.PlannerResponse> joinPlanner(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody PlannerDto.JoinRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.joinPlanner(
                        getEmail(authHeader),
                        request
                )
        );
    }

    @DeleteMapping("/{plannerId}/members/{targetEmail}")
    public ResponseEntity<String> removeMember(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId,
            @PathVariable String targetEmail
    ) {
        plannerService.removeMember(
                plannerId,
                getEmail(authHeader),
                targetEmail
        );

        return ResponseEntity.ok("일행을 추방했습니다.");
    }

    @DeleteMapping("/{plannerId}/leave")
    public ResponseEntity<String> leavePlanner(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId
    ) {
        plannerService.leavePlanner(
                plannerId,
                getEmail(authHeader)
        );

        return ResponseEntity.ok("플래너에서 나왔습니다.");
    }

    // -------------------------------------------------------------------------
    // Shared TravelDetail
    // Timeline / Data가 CRUD하고 Note는 같은 details를 카드로 참조한다.
    // -------------------------------------------------------------------------

    @PostMapping("/{plannerId}/details")
    public ResponseEntity<PlannerDto.DetailResponse> addDetail(
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.AddDetailRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.addDetail(
                        plannerId,
                        request
                )
        );
    }

    @PutMapping("/details/{detailId}")
    public ResponseEntity<PlannerDto.DetailResponse> updateDetail(
            @PathVariable Long detailId,
            @RequestBody PlannerDto.UpdateDetailRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updateDetail(
                        detailId,
                        request
                )
        );
    }

    @DeleteMapping("/details/{detailId}")
    public ResponseEntity<String> deleteDetail(
            @PathVariable Long detailId
    ) {
        plannerService.deleteDetail(detailId);

        return ResponseEntity.ok("일정이 삭제되었습니다.");
    }

    // -------------------------------------------------------------------------
    // Independent Expense
    // -------------------------------------------------------------------------

    @PostMapping("/{plannerId}/expenses")
    public ResponseEntity<PlannerDto.ExpenseResponse> addExpense(
            @PathVariable Long plannerId,
            @RequestBody PlannerDto.AddExpenseRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.addExpense(
                        plannerId,
                        request
                )
        );
    }

    @PutMapping("/expenses/{expenseId}")
    public ResponseEntity<PlannerDto.ExpenseResponse> updateExpense(
            @PathVariable Long expenseId,
            @RequestBody PlannerDto.UpdateExpenseRequest request
    ) {
        return ResponseEntity.ok(
                plannerService.updateExpense(
                        expenseId,
                        request
                )
        );
    }

    @DeleteMapping("/expenses/{expenseId}")
    public ResponseEntity<String> deleteExpense(
            @PathVariable Long expenseId
    ) {
        plannerService.deleteExpense(expenseId);

        return ResponseEntity.ok("지출 항목이 삭제되었습니다.");
    }
}
