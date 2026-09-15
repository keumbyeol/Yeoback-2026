package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.entity.InvitationStatus;
import org.example.entity.InvitationType;

import java.time.LocalDateTime;

public class PlannerInvitationDto {


    // -------------------------------------------------------------------------
    // 친구 초대 요청
    // -------------------------------------------------------------------------

    @Getter
    public static class FriendInviteRequest {

        private String email;
    }


    // -------------------------------------------------------------------------
    // 플래너 초대 응답
    // -------------------------------------------------------------------------

    @Getter
    @AllArgsConstructor
    public static class InvitationResponse {

        private Long invitationId;

        private Long plannerId;

        private String plannerTitle;

        private String inviterEmail;

        private String inviterNickname;

        private String inviteeEmail;

        private InvitationType type;

        private InvitationStatus status;

        private LocalDateTime createdAt;

        private LocalDateTime expiresAt;
    }
}