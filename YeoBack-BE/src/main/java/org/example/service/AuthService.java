package org.example.service;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.AuthDto;
import org.example.entity.RefreshToken;
import org.example.entity.User;
import org.example.repository.RefreshTokenRepository;
import org.example.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // 회원가입
    @Transactional
    public AuthDto.SignupResponse signup(AuthDto.SignupRequest request) {
        if (userRepository.existsByLoginId(request.getLoginId())) {
            throw new RuntimeException("이미 사용 중인 아이디입니다.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("이미 사용 중인 이메일입니다.");
        }

        User user = User.builder()
                .loginId(request.getLoginId())
                .password(passwordEncoder.encode(request.getPassword()))
                .nickname(request.getNickname())
                .email(request.getEmail())
                .build();

        userRepository.save(user);
        return new AuthDto.SignupResponse("회원가입 성공", request.getLoginId());
    }

    // 로그인
    @Transactional
    public AuthDto.LoginResponse login(AuthDto.LoginRequest request) {
        User user = userRepository.findByLoginId(request.getLoginId())
                .orElseThrow(() -> new RuntimeException("아이디 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("아이디 또는 비밀번호가 올바르지 않습니다.");
        }

        //access/refresh 토큰 동시 발급
        String accessToken = jwtUtil.generateAccessToken(user.getLoginId());
        String refreshToken = jwtUtil.generateRefreshToken(user.getLoginId());

        //리프레쉬 토큰 db 저장
        refreshTokenRepository.findByLoginId(user.getLoginId())
                .ifPresentOrElse(
                        existingToken -> existingToken.updateToken(refreshToken),
                        () -> refreshTokenRepository.save(
                                RefreshToken.builder()
                                        .loginId(user.getLoginId())
                                        .refreshToken(refreshToken)
                                        .build()
                        )
                );

        return new AuthDto.LoginResponse(accessToken, refreshToken, user.getNickname(), user.getEmail());
    }

    @Transactional
    public void logout(String loginId) {
        refreshTokenRepository.deleteByLoginId(loginId);
    }

    @Transactional(readOnly = true)
    public AuthDto.ReissueResponse reissue(String refreshToken) {
        //리프레쉬 토큰 유효성 검증
        if(!jwtUtil.validateToken(refreshToken)) {
            throw new RuntimeException("리프레쉬 토큰이 만료되었거나 유효하지 않습니다.");
        }

        //유저 정보 추출
        String loginId = jwtUtil.extractLoginId(refreshToken);

        RefreshToken savedToken = refreshTokenRepository.findByLoginId(loginId)
                .orElseThrow(() -> new RuntimeException("로그아웃된 사용자이거나 토큰이 존재하지 않습니다."));

        if(!savedToken.getRefreshToken().equals(refreshToken)) {
            throw new RuntimeException("토큰 정보가 일치하지 않습니다.");
        }

        String newAccessToken = jwtUtil.generateAccessToken(loginId);
        return new AuthDto.ReissueResponse(newAccessToken);
    }
}