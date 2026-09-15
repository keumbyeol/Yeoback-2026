package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerMemberDto;
import org.example.service.PlannerMemberService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planners/{plannerId}/members")
@RequiredArgsConstructor
public class PlannerMemberController {

    private final PlannerMemberService plannerMemberService;


    // -------------------------------------------------------------------------
    // 플래너 멤버 목록 조회
    // GET /api/planners/{plannerId}/members
    // -------------------------------------------------------------------------

    @GetMapping
    public ResponseEntity<List<PlannerMemberDto.MemberResponse>> getMembers(
            @PathVariable Long plannerId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                plannerMemberService.getMembers(
                        plannerId,
                        authentication.getName()
                )
        );
    }


    // -------------------------------------------------------------------------
    // OWNER가 특정 멤버 내보내기
    // DELETE /api/planners/{plannerId}/members/{memberId}
    // -------------------------------------------------------------------------

    @DeleteMapping("/{memberId}")
    public ResponseEntity<String> removeMember(
            @PathVariable Long plannerId,
            @PathVariable Long memberId,
            Authentication authentication
    ) {

        plannerMemberService.removeMember(
                plannerId,
                memberId,
                authentication.getName()
        );

        return ResponseEntity.ok(
                "일행을 내보냈습니다."
        );
    }


    // -------------------------------------------------------------------------
    // 내가 플래너 나가기
    // DELETE /api/planners/{plannerId}/members/me
    // -------------------------------------------------------------------------

    @DeleteMapping("/me")
    public ResponseEntity<String> leavePlanner(
            @PathVariable Long plannerId,
            Authentication authentication
    ) {

        plannerMemberService.leavePlanner(
                plannerId,
                authentication.getName()
        );

        return ResponseEntity.ok(
                "플래너에서 나왔습니다."
        );
    }
}