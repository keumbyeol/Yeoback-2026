package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class AuthDto {

    // 회원가입 요청
    @Getter
    @NoArgsConstructor
    public static class SignupRequest {
        private String loginId;
        private String password;
        private String nickname;
        private String email;
    }

    // 로그인 요청
    @Getter
    @NoArgsConstructor
    public static class LoginRequest {
        private String loginId;
        private String password;
    }

    // 로그인 응답 (JWT 토큰 반환)
    @Getter
    @AllArgsConstructor
    public static class LoginResponse {
        private String accessToken;
        private String refreshToken;
        private String nickname;
        private String email;
    }

    // 회원가입 응답
    @Getter
    @AllArgsConstructor
    public static class SignupResponse {
        private String message;
        private String loginId;
    }

    @Getter
    @AllArgsConstructor
    public static class ReissueResponse {
        private String accessToken;
    }
}
