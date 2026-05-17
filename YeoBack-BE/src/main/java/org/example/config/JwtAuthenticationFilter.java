package org.example.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

//api 요청당 한 번만 필터를 거치게 함
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException{
        //요청헤더에서 항목 꺼내오기
        String authorizationHeader = request.getHeader("Authorization");

        //토큰이 bearer로 시작하는지 확인
        if(authorizationHeader != null && authorizationHeader.startsWith("Bearer ")){
            String token = authorizationHeader.substring(7);
            if(jwtUtil.validateToken(token)){
                String loginId = jwtUtil.extractLoginId(token);
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(loginId, null, Collections.emptyList());

                SecurityContextHolder.getContext().setAuthentication(authentication);

            }
        }
        //실제 컨트롤러로 요청 넘기기
        filterChain.doFilter(request,response);

    }

}
