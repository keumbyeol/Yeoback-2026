package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AuthDto;
import org.example.config.JwtUtil;
import org.example.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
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
    @PostMapping("/login")
    public ResponseEntity<AuthDto.LoginResponse> login(@RequestBody AuthDto.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // 로그아웃 (클라이언트에서 토큰 삭제)
    @PostMapping("/logout")
    public ResponseEntity<String> logout(@RequestHeader("Authorization") String authHeader) {
        if(authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("토큰이 없습니다.");
        }

        String token = authHeader.substring(7);
        String loginId = jwtUtil.extractLoginId(token);
        authService.logout(loginId);
        return ResponseEntity.ok("로그아웃 성공");
    }

    //리프레쉬 토큰 재발급
    @PostMapping("/reissue")
    public ResponseEntity<AuthDto.ReissueResponse> reissue(@RequestHeader("Refresh-Token") String refreshToken) {
        // 프론트가 보낸 헤더에서 토큰 문자열만 순수하게 파싱 (필요 시 Bearer 제거)
        String pureToken = refreshToken.startsWith("Bearer ") ? refreshToken.substring(7) : refreshToken;

        return ResponseEntity.ok(authService.reissue(pureToken));
    }
}
