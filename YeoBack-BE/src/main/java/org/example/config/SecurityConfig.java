package org.example.config;

import lombok.RequiredArgsConstructor;
import jakarta.annotation.PostConstruct;

import org.example.config.oauth.OAuth2SuccessHandler;
import org.example.repository.UserRepository;
import org.example.service.CustomOAuth2UserService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpStatus;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtUtil jwtUtil;

    private final UserRepository userRepository;

    private final CustomOAuth2UserService customOAuth2UserService;

    private final OAuth2SuccessHandler oAuth2SuccessHandler;

    @Value("${cors.allowed-origin}")
    private String allowedOrigin;

    @PostConstruct
    public void printCorsOrigin() {
        System.out.println("========== CORS ALLOWED ORIGIN ==========");
        System.out.println(allowedOrigin);
        System.out.println("=========================================");
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http
    ) throws Exception {

        http

                // =================================================
                // CORS
                // =================================================
                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource()
                        )
                )

                // =================================================
                // CSRF
                // =================================================
                .csrf(csrf ->
                        csrf.disable()
                )

                // =================================================
                // JWT 기반 Stateless
                // =================================================
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // =================================================
                // API 권한 설정
                // =================================================
                .authorizeHttpRequests(auth ->
                        auth

                                // ---------------------------------
                                // Swagger
                                // ---------------------------------
                                .requestMatchers(
                                        "/apis",
                                        "/apis/**",
                                        "/v3/api-docs",
                                        "/v3/api-docs/**",
                                        "/swagger-ui/**",
                                        "/swagger-ui.html"
                                )
                                .permitAll()

                                // ---------------------------------
                                // 업로드 이미지 공개
                                // ---------------------------------
                                .requestMatchers(
                                        "/uploads/**"
                                )
                                .permitAll()

                                // ---------------------------------
                                // AI 일정 API
                                // ---------------------------------
                                .requestMatchers(
                                        "/api/travel/ai-plan",
                                        "/api/travel/ai-regions"
                                )
                                .permitAll()

                                // ---------------------------------
                                // 관리자 API
                                // ADMIN 권한만 접근 가능
                                // ---------------------------------
                                .requestMatchers(
                                        "/api/admin/**"
                                )
                                .hasRole("ADMIN")

                                // ---------------------------------
                                // 로그인 / OAuth 관련 API
                                // ---------------------------------
                                .requestMatchers(
                                        "/api/planner-invitations/email/preview",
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

                                // ---------------------------------
                                // WebSocket handshake
                                // ---------------------------------
                                .requestMatchers(
                                        "/ws",
                                        "/ws/**"
                                )
                                .permitAll()

                                // ---------------------------------
                                // 여행지 검색 API
                                // ---------------------------------
                                .requestMatchers(
                                        "/api/search",
                                        "/api/search/**"
                                )
                                .permitAll()

                                // ---------------------------------
                                // 나머지는 로그인 필요
                                // ---------------------------------
                                .anyRequest()
                                .authenticated()
                )

                // =================================================
                // API 인증 및 권한 오류 처리
                //
                // 기존:
                // 인증되지 않은 API 요청이 /login으로 이동할 수 있음
                //
                // 수정:
                // 인증 실패 -> 401 Unauthorized
                // 권한 부족 -> 403 Forbidden
                //
                // API 이외의 OAuth2 로그인 동작은 유지
                // =================================================
                .exceptionHandling(exception ->
                        exception

                                .defaultAuthenticationEntryPointFor(
                                        (request, response, authException) -> {
                                            response.sendError(
                                                    HttpStatus.UNAUTHORIZED.value(),
                                                    "Unauthorized"
                                            );
                                        },
                                        new AntPathRequestMatcher("/api/**")
                                )

                                .accessDeniedHandler(
                                        (request, response, accessDeniedException) -> {
                                            response.sendError(
                                                    HttpStatus.FORBIDDEN.value(),
                                                    "Forbidden"
                                            );
                                        }
                                )
                )

                // =================================================
                // OAuth2 로그인
                // =================================================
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

                // =================================================
                // JWT Filter
                // =================================================
                .addFilterBefore(
                        new JwtAuthenticationFilter(
                                jwtUtil,
                                userRepository
                        ),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    // =====================================================
    // CORS 설정
    // =====================================================
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        // 기존에 등록한 주소를 유지하면서 로컬 개발용 사설 IP 패턴도 허용합니다.
        // 운영 환경에 배포할 때는 사설 IP 패턴을 제거하거나 개발 프로필로 분리하세요.
        List<String> allowedPatterns = new ArrayList<>(
                Arrays.stream(allowedOrigin.split(","))
                        .map(String::trim)
                        .filter(origin -> !origin.isBlank())
                        .toList()
        );

        allowedPatterns.add("http://localhost:*");
        allowedPatterns.add("http://127.0.0.1:*");
        allowedPatterns.add("http://192.168.*.*:*");
        allowedPatterns.add("http://10.*.*.*:*");
        for (int secondOctet = 16; secondOctet <= 31; secondOctet++) {
            allowedPatterns.add("http://172." + secondOctet + ".*.*:*");
        }

        configuration.setAllowedOriginPatterns(allowedPatterns);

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
