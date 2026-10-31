package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerInvitationDto;
import org.example.service.PlannerEmailInvitationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class PlannerEmailInvitationController {

    private final PlannerEmailInvitationService service;

    @PostMapping("/api/planners/{plannerId}/invitations/email")
    public ResponseEntity<PlannerInvitationDto.InvitationResponse> send(
            @PathVariable Long plannerId,
            @RequestBody PlannerInvitationDto.FriendInviteRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(service.sendInvitation(plannerId, authentication.getName(), request));
    }

    // 링크를 로그인 전에 열어도 확인할 수 있는 공개 API
    @GetMapping("/api/planner-invitations/email/preview")
    public ResponseEntity<PlannerEmailInvitationService.EmailInvitationPreview> preview(
            @RequestParam String token
    ) {
        return ResponseEntity.ok(service.preview(token));
    }

    @PatchMapping("/api/planner-invitations/email/accept")
    public ResponseEntity<PlannerInvitationDto.InvitationResponse> accept(
            @RequestParam String token,
            Authentication authentication
    ) {
        return ResponseEntity.ok(service.accept(token, authentication.getName()));
    }

    @PatchMapping("/api/planner-invitations/email/reject")
    public ResponseEntity<PlannerInvitationDto.InvitationResponse> reject(
            @RequestParam String token,
            Authentication authentication
    ) {
        return ResponseEntity.ok(service.reject(token, authentication.getName()));
    }
}
