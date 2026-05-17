package org.example.repository;

import org.example.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

//JpaRepository  상속받아 엔티티 관리.
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    //로그인 아이디로 유저의 리프레쉬 토큰 찾아오기. 존재하지 않을 경우를 위해 Optional 반환
    Optional<RefreshToken> findByLoginId(String loginId);

    //로그아웃 시 리프레쉬 토큰 삭제
    void deleteByLoginId(String loginId);
}
