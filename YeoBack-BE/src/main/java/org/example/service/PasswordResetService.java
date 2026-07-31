package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.entity.PasswordResetCode;
import org.example.entity.User;
import org.example.repository.PasswordResetCodeRepository;
import org.example.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetCodeRepository codeRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailService mailService;

    @Transactional
    public void requestCode(String email) {
        if (!userRepository.existsByEmail(email)) {
            throw new RuntimeException("가입되지 않은 이메일입니다.");
        }

        String code = String.format("%06d", new Random().nextInt(1_000_000));

        codeRepository.deleteByEmail(email);
        codeRepository.save(PasswordResetCode.builder()
                .email(email)
                .code(code)
                .expiresAt(LocalDateTime.now().plusMinutes(5))
                .verified(false)
                .build());

        mailService.sendResetCode(email, code);
    }

    @Transactional
    public void verifyCode(String email, String code) {
        PasswordResetCode resetCode = codeRepository.findTopByEmailOrderByIdDesc(email)
                .orElseThrow(() -> new RuntimeException("인증코드를 먼저 요청해주세요."));

        if (resetCode.isExpired()) {
            throw new RuntimeException("인증코드가 만료되었습니다.");
        }
        if (!resetCode.getCode().equals(code)) {
            throw new RuntimeException("인증코드가 일치하지 않습니다.");
        }

        resetCode.markVerified();
    }

    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        PasswordResetCode resetCode = codeRepository.findTopByEmailOrderByIdDesc(email)
                .orElseThrow(() -> new RuntimeException("인증코드를 먼저 요청해주세요."));

        if (!resetCode.isVerified() || !resetCode.getCode().equals(code)) {
            throw new RuntimeException("인증이 완료되지 않았습니다.");
        }
        if (resetCode.isExpired()) {
            throw new RuntimeException("인증코드가 만료되었습니다.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        user.updatePassword(passwordEncoder.encode(newPassword));
        codeRepository.deleteByEmail(email);
    }
}