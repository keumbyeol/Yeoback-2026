
package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.example.entity.UserRole;

public class AuthDto {

    // 회원가입 요청
    @Getter
    @NoArgsConstructor
    public static class SignupRequest {
        private String email;
        private String password;
        private String nickname;
    }

    // 로그인 요청
    @Getter
    @NoArgsConstructor
    public static class LoginRequest {
        private String email;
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
        private String profileImage;
        private UserRole role;
    }

    // 회원가입 응답
    @Getter
    @AllArgsConstructor
    public static class SignupResponse {
        private String message;
        private String email;
    }

    @Getter
    @AllArgsConstructor
    public static class ReissueResponse {
        private String accessToken;
    }

    // 비밀번호 찾기 - 인증코드 요청
    @Getter
    @NoArgsConstructor
    public static class PasswordFindRequest {
        private String email;
    }

    // 비밀번호 찾기 - 인증코드 확인
    @Getter
    @NoArgsConstructor
    public static class PasswordVerifyRequest {
        private String email;
        private String code;
    }

    // 비밀번호 찾기 - 새 비밀번호 설정
    @Getter
    @NoArgsConstructor
    public static class PasswordResetRequest {
        private String email;
        private String code;
        private String newPassword;
    }

    // ===== 마이페이지 =====

    // 내 정보 조회 응답
    @Getter
    @AllArgsConstructor
    public static class MyPageResponse {
        private String email;
        private String nickname;
        private String profileImage;
        private UserRole role;
    }

    // 프로필 수정 요청
    @Getter
    @NoArgsConstructor
    public static class UpdateProfileRequest {
        private String nickname;
        private String profileImage;
    }

    // 비밀번호 변경 요청 (로그인 상태)
    @Getter
    @NoArgsConstructor
    public static class ChangePasswordRequest {
        private String currentPassword;
        private String newPassword;
    }

    // 회원 탈퇴 요청
    @Getter
    @NoArgsConstructor
    public static class WithdrawRequest {
        private String password;
    }
}
