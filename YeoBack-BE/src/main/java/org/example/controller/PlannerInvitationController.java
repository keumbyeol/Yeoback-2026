package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerInvitationDto;
import org.example.service.PlannerInvitationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PlannerInvitationController {

    private final PlannerInvitationService plannerInvitationService;


    // -------------------------------------------------------------------------
    // 친구를 플래너에 초대
    //
    // POST /api/planners/{plannerId}/invitations/friends
    // -------------------------------------------------------------------------

    @PostMapping(
            "/api/planners/{plannerId}/invitations/friends"
    )
    public ResponseEntity<PlannerInvitationDto.InvitationResponse> inviteFriend(
            @PathVariable Long plannerId,
            @RequestBody PlannerInvitationDto.FriendInviteRequest request,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                plannerInvitationService.inviteFriend(
                        plannerId,
                        authentication.getName(),
                        request
                )
        );
    }


    // -------------------------------------------------------------------------
    // 내가 받은 플래너 초대
    //
    // GET /api/planner-invitations/received
    // -------------------------------------------------------------------------

    @GetMapping(
            "/api/planner-invitations/received"
    )
    public ResponseEntity<List<PlannerInvitationDto.InvitationResponse>>
    getReceivedInvitations(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                plannerInvitationService.getReceivedInvitations(
                        authentication.getName()
                )
        );
    }


    // -------------------------------------------------------------------------
    // 플래너 초대 수락
    //
    // PATCH /api/planner-invitations/{invitationId}/accept
    // -------------------------------------------------------------------------

    @PatchMapping(
            "/api/planner-invitations/{invitationId}/accept"
    )
    public ResponseEntity<PlannerInvitationDto.InvitationResponse>
    acceptInvitation(
            @PathVariable Long invitationId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                plannerInvitationService.acceptInvitation(
                        invitationId,
                        authentication.getName()
                )
        );
    }


    // -------------------------------------------------------------------------
    // 플래너 초대 거절
    //
    // PATCH /api/planner-invitations/{invitationId}/reject
    // -------------------------------------------------------------------------

    @PatchMapping(
            "/api/planner-invitations/{invitationId}/reject"
    )
    public ResponseEntity<PlannerInvitationDto.InvitationResponse>
    rejectInvitation(
            @PathVariable Long invitationId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                plannerInvitationService.rejectInvitation(
                        invitationId,
                        authentication.getName()
                )
        );
    }
}