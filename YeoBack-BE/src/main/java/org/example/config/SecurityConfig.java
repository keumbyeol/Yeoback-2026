package org.example.config;

import lombok.RequiredArgsConstructor;
import org.example.config.oauth.OAuth2SuccessHandler;
import org.example.service.CustomOAuth2UserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtUtil jwtUtil;
    private final CustomOAuth2UserService customOAuth2UserService;
    private final OAuth2SuccessHandler oAuth2SuccessHandler;

    // 콤마로 구분된 여러 origin 허용
    // 예:
    // http://localhost:8081,http://localhost:5177
    @Value("${cors.allowed-origin}")
    private String allowedOrigin;

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http
    ) throws Exception {

        http
                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource()
                        )
                )

                .csrf(csrf ->
                        csrf.disable()
                )

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth ->
                        auth

                                // -------------------------------------------------
                                // Swagger 허용
                                // -------------------------------------------------
                                .requestMatchers(
                                        "/apis",
                                        "/apis/**",
                                        "/v3/api-docs",
                                        "/v3/api-docs/**",
                                        "/swagger-ui/**",
                                        "/swagger-ui.html"
                                )
                                .permitAll()

                                // -------------------------------------------------
                                // 업로드 이미지 공개
                                //
                                // React Native / Web의 Image 컴포넌트가
                                // Authorization 헤더 없이 접근할 수 있도록 한다.
                                //
                                // 예:
                                // /uploads/planner-images/abc.jpg
                                // -------------------------------------------------
                                .requestMatchers(
                                        "/uploads/**"
                                )
                                .permitAll()

                                // -------------------------------------------------
                                // 파이썬 연동 테스트 임시 허가
                                // -------------------------------------------------
                                .requestMatchers(
                                        "/api/travel/ai-plan"
                                )
                                .permitAll()

                                // -------------------------------------------------
                                // 관리자 API 임시 허가
                                // -------------------------------------------------
                                .requestMatchers(
                                        "/api/admin/**"
                                )
                                .permitAll()

                                // -------------------------------------------------
                                // 일반 로그인 / OAuth 관련 공개 API
                                // -------------------------------------------------
                                .requestMatchers(
                                        "/api/auth/signup",
                                        "/api/auth/login",
                                        "/api/auth/reissue",
                                        "/api/auth/password/find",
                                        "/api/auth/password/verify",
                                        "/api/auth/password/reset",
                                        "/login/**",
                                        "/oauth2/**"
                                )
                                .permitAll()

                                // -------------------------------------------------
                                // 여행지 조회는 로그인 없이 허용
                                // -------------------------------------------------
                                .requestMatchers(
                                        "/api/search",
                                        "/api/search/**"
                                )
                                .permitAll()

                                // -------------------------------------------------
                                // 나머지는 로그인 필요
                                // -------------------------------------------------
                                .anyRequest()
                                .authenticated()
                )

                // -------------------------------------------------
                // OAuth2 로그인
                // -------------------------------------------------
                .oauth2Login(oauth2 ->
                        oauth2
                                .userInfoEndpoint(
                                        userInfo ->
                                                userInfo.userService(
                                                        customOAuth2UserService
                                                )
                                )
                                .successHandler(
                                        oAuth2SuccessHandler
                                )
                )

                // -------------------------------------------------
                // JWT 필터
                // -------------------------------------------------
                .addFilterBefore(
                        new JwtAuthenticationFilter(
                                jwtUtil
                        ),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                Arrays.stream(
                                allowedOrigin.split(",")
                        )
                        .map(String::trim)
                        .toList()
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "DELETE",
                        "OPTIONS",
                        "PATCH"
                )
        );

        configuration.setAllowedHeaders(
                List.of("*")
        );

        configuration.setExposedHeaders(
                List.of(
                        "Authorization"
                )
        );

        configuration.setAllowCredentials(
                true
        );

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }
}