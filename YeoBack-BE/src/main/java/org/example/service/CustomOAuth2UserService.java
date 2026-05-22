package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.oauth.*;
import org.example.entity.User;
import org.example.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);
        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        OAuth2UserInfo oAuth2UserInfo = null;
        try {
            if (registrationId.equals("google")) {
                oAuth2UserInfo = new GoogleUserInfo(oAuth2User.getAttributes());
            } else if (registrationId.equals("kakao")) {
                oAuth2UserInfo = new KakaoUserInfo(oAuth2User.getAttributes());
            } else if (registrationId.equals("naver")) {
                oAuth2UserInfo = new NaverUserInfo(oAuth2User.getAttributes());
            }
        } catch (Exception e) {
            throw new OAuth2AuthenticationException("소셜 로그인 데이터 파싱 실패");
        }

        if (oAuth2UserInfo == null) {
            throw new OAuth2AuthenticationException("지원하지 않는 소셜 로그인입니다.");
        }

        String loginId = oAuth2UserInfo.getProvider() + "_" + oAuth2UserInfo.getProviderId();

        String email = null;
        String nickname = null;
        try {
            email = oAuth2UserInfo.getEmail();
            nickname = oAuth2UserInfo.getNickname();
        } catch (Exception e) {
        }

        final String finalEmail = email;
        final String finalNickname = nickname;

        User user = userRepository.findByLoginId(loginId)
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .loginId(loginId)
                            .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                            .nickname(finalNickname != null && !finalNickname.isBlank() ? finalNickname : "소셜유저")
                            .email(finalEmail != null && !finalEmail.isBlank() ? finalEmail : loginId + "@yeoback.com")
                            .build();
                    return userRepository.save(newUser);
                });

        Map<String, Object> customAttributes = new HashMap<>(oAuth2User.getAttributes());
        customAttributes.put("loginId", loginId);

        return new DefaultOAuth2User(
                Collections.singleton(new SimpleGrantedAuthority("ROLE_USER")),
                customAttributes,
                "loginId"
        );
    }
}