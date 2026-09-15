package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class PlannerPresenceDto {

    // =========================================================
    // 플래너 접속 요청
    // =========================================================

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JoinRequest {

        private Long plannerId;
    }


    // =========================================================
    // 접속 중인 사용자 정보
    // =========================================================

    @Getter
    @AllArgsConstructor
    public static class UserResponse {

        private Long userId;

        private String nickname;

        private String profileImage;
    }
}