package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.example.entity.PlannerMemberRole;

public class PlannerMemberDto {

    // 플래너 멤버 조회 응답
    @Getter
    @AllArgsConstructor
    public static class MemberResponse {

        private Long memberId;

        private Long userId;

        private String email;

        private String nickname;

        private String profileImage;

        private PlannerMemberRole role;
    }
}