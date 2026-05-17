package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AuthDto;
import org.example.config.JwtUtil;
import org.example.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;

    // 회원가입
    @PostMapping("/signup")
    public ResponseEntity<AuthDto.SignupResponse> signup(@RequestBody AuthDto.SignupRequest request) {
        return ResponseEntity.ok(authService.signup(request));
    }

    // 로그인
    @PostMapping("/signin")
    public ResponseEntity<AuthDto.LoginResponse> login(@RequestBody AuthDto.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // 로그아웃
    @PostMapping("/signout")
    public ResponseEntity<String> logout(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("토큰이 없습니다.");
        }
        String token = authHeader.substring(7);
        String loginId = jwtUtil.extractLoginId(token);
        authService.logout(loginId);
        return ResponseEntity.ok("로그아웃 성공");
    }

    // 리프레시 토큰 재발급
    @PostMapping("/reissue")
    public ResponseEntity<AuthDto.ReissueResponse> reissue(@RequestHeader("Refresh-Token") String refreshToken) {
        String pureToken = refreshToken.startsWith("Bearer ") ? refreshToken.substring(7) : refreshToken;
        return ResponseEntity.ok(authService.reissue(pureToken));
    }
}
