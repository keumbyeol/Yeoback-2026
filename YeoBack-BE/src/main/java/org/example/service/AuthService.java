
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
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("이미 사용 중인 이메일입니다.");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .nickname(request.getNickname())
                .build();

        userRepository.save(user);
        return new AuthDto.SignupResponse("회원가입 성공", request.getEmail());
    }

    // 로그인
    @Transactional
    public AuthDto.LoginResponse login(AuthDto.LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("이메일 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }

        // access/refresh 토큰 동시 발급 (subject = email)
        String accessToken = jwtUtil.generateAccessToken(user.getEmail());
        String refreshToken = jwtUtil.generateRefreshToken(user.getEmail());

        // 리프레쉬 토큰 db 저장
        refreshTokenRepository.findByEmail(user.getEmail())
                .ifPresentOrElse(
                        existingToken -> existingToken.updateToken(refreshToken),
                        () -> refreshTokenRepository.save(
                                RefreshToken.builder()
                                        .email(user.getEmail())
                                        .refreshToken(refreshToken)
                                        .build()
                        )
                );

        return new AuthDto.LoginResponse(
                accessToken,
                refreshToken,
                user.getNickname(),
                user.getEmail(),
                user.getProfileImage(),
                user.getRole()
        );
    }

    @Transactional
    public void logout(String email) {
        refreshTokenRepository.deleteByEmail(email);
    }

    @Transactional(readOnly = true)
    public AuthDto.ReissueResponse reissue(String refreshToken) {
        // 리프레쉬 토큰 유효성 검증
        if (!jwtUtil.validateToken(refreshToken)) {
            throw new RuntimeException("리프레쉬 토큰이 만료되었거나 유효하지 않습니다.");
        }

        // 유저 정보 추출
        String email = jwtUtil.extractEmail(refreshToken);

        RefreshToken savedToken = refreshTokenRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("로그아웃된 사용자이거나 토큰이 존재하지 않습니다."));

        if (!savedToken.getRefreshToken().equals(refreshToken)) {
            throw new RuntimeException("토큰 정보가 일치하지 않습니다.");
        }

        String newAccessToken = jwtUtil.generateAccessToken(email);
        return new AuthDto.ReissueResponse(newAccessToken);
    }

    // ===== 마이페이지 =====

    // 내 정보 조회
    @Transactional(readOnly = true)
    public AuthDto.MyPageResponse getMyPage(String email) {
        User user = findUserByEmail(email);

        return new AuthDto.MyPageResponse(
                user.getEmail(),
                user.getNickname(),
                user.getProfileImage(),
                user.getRole()
        );
    }

    // 프로필 수정
    @Transactional
    public AuthDto.MyPageResponse updateProfile(String email, AuthDto.UpdateProfileRequest request) {
        User user = findUserByEmail(email);
        user.updateProfile(request.getNickname(), request.getProfileImage());

        return new AuthDto.MyPageResponse(
                user.getEmail(),
                user.getNickname(),
                user.getProfileImage(),
                user.getRole()
        );
    }

    // 비밀번호 변경 (로그인 상태)
    @Transactional
    public void changePassword(String email, AuthDto.ChangePasswordRequest request) {
        User user = findUserByEmail(email);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("현재 비밀번호가 일치하지 않습니다.");
        }

        user.updatePassword(passwordEncoder.encode(request.getNewPassword()));
    }

    // 회원 탈퇴
    @Transactional
    public void withdraw(String email, AuthDto.WithdrawRequest request) {
        User user = findUserByEmail(email);

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("비밀번호가 일치하지 않습니다.");
        }

        refreshTokenRepository.deleteByEmail(email);
        userRepository.delete(user);
        // TODO: 참여 중인 플래너, 그룹 멤버십 등 연관 데이터 정리 필요하면 여기에 추가
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
    }
}
