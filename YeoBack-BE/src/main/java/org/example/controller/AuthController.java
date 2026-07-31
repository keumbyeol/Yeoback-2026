package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AuthDto;
import org.example.config.JwtUtil;
import org.example.service.AuthService;
import org.example.service.PasswordResetService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final PasswordResetService passwordResetService;

    // 회원가입
    @PostMapping("/signup")
    public ResponseEntity<AuthDto.SignupResponse> signup(@RequestBody AuthDto.SignupRequest request) {
        return ResponseEntity.ok(authService.signup(request));
    }

    // 로그인
    @PostMapping("/login")
    public ResponseEntity<AuthDto.LoginResponse> login(@RequestBody AuthDto.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // 로그아웃 (클라이언트에서 토큰 삭제)
    @PostMapping("/logout")
    public ResponseEntity<String> logout(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("토큰이 없습니다.");
        }

        String token = authHeader.substring(7);
        String email = jwtUtil.extractEmail(token);
        authService.logout(email);
        return ResponseEntity.ok("로그아웃 성공");
    }

    // 리프레쉬 토큰 재발급
    @PostMapping("/reissue")
    public ResponseEntity<AuthDto.ReissueResponse> reissue(@RequestHeader("Refresh-Token") String refreshToken) {
        String pureToken = refreshToken.startsWith("Bearer ") ? refreshToken.substring(7) : refreshToken;
        return ResponseEntity.ok(authService.reissue(pureToken));
    }

    // 비밀번호 찾기 - 인증코드 요청
    @PostMapping("/password/find")
    public ResponseEntity<String> findPassword(@RequestBody AuthDto.PasswordFindRequest request) {
        passwordResetService.requestCode(request.getEmail());
        return ResponseEntity.ok("인증코드가 이메일로 발송되었습니다.");
    }

    // 비밀번호 찾기 - 인증코드 확인
    @PostMapping("/password/verify")
    public ResponseEntity<String> verifyPasswordCode(@RequestBody AuthDto.PasswordVerifyRequest request) {
        passwordResetService.verifyCode(request.getEmail(), request.getCode());
        return ResponseEntity.ok("인증되었습니다.");
    }

    // 비밀번호 찾기 - 새 비밀번호 설정
    @PostMapping("/password/reset")
    public ResponseEntity<String> resetPassword(@RequestBody AuthDto.PasswordResetRequest request) {
        passwordResetService.resetPassword(request.getEmail(), request.getCode(), request.getNewPassword());
        return ResponseEntity.ok("비밀번호가 재설정되었습니다.");
    }

    // ===== 마이페이지 =====

    // 내 정보 조회
    @GetMapping("/me")
    public ResponseEntity<AuthDto.MyPageResponse> getMyPage(Authentication authentication) {
        return ResponseEntity.ok(authService.getMyPage(authentication.getName()));
    }

    // 프로필 수정
    @PutMapping("/me")
    public ResponseEntity<AuthDto.MyPageResponse> updateProfile(
            Authentication authentication,
            @RequestBody AuthDto.UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(authService.updateProfile(authentication.getName(), request));
    }

    // 비밀번호 변경 (로그인 상태)
    @PutMapping("/me/password")
    public ResponseEntity<String> changePassword(
            Authentication authentication,
            @RequestBody AuthDto.ChangePasswordRequest request
    ) {
        authService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok("비밀번호가 변경되었습니다.");
    }

    // 회원 탈퇴
    @DeleteMapping("/me")
    public ResponseEntity<String> withdraw(
            Authentication authentication,
            @RequestBody AuthDto.WithdrawRequest request
    ) {
        authService.withdraw(authentication.getName(), request);
        return ResponseEntity.ok("탈퇴가 완료되었습니다.");
    }
}