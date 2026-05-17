package org.example.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import java.security.Key;
import java.util.Date;
import java.nio.charset.StandardCharsets;

@Component
public class JwtUtil {

 /*
 * 고정 키 저장 변수->yml에 등록된 문자열 기반으로 생성된 고정 키
 * */
    private final Key key;

    //토큰 유효 시간
    private final long EXPIRATION_TIME = 1000*60*60*24;

    //스프링 생성자 주입 및 고정 키 초기화
    public JwtUtil(@Value("${jwt.secret}") String secretKey)
    {
        //읽어온 문자열 비밀키를 바이트 배열로 깨트리고 key 객체 변환
        this.key = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
    }

    //토큰 생성
    public String generateToken(String loginId){
        return Jwts.builder()
                .setSubject(loginId)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis()+EXPIRATION_TIME))
                .signWith(key)
                .compact();
    }

    //토큰에서 loginId 추출
    public String extractLoginId(String token){
        return getClaims(token).getSubject();
    }

    //토큰 유효성 검증
    public boolean validateToken(String token){
        try {
            getClaims(token);
            return true;
        }catch(Exception e){
            return false;
        }
    }

    //토큰 복호화 및 검증 공통 로직
    private Claims getClaims(String token){
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token).getBody();
    }
}
