package org.example.repository;

import org.example.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserAccountRepository
        extends JpaRepository<UserAccount, Long> {

    // 사용자 계좌 전체 조회 (등록순)
    List<UserAccount> findByUser_UserIdOrderByCreatedAtAscAccountIdAsc(
            Long userId
    );

    // 사용자 대표 계좌 조회
    Optional<UserAccount> findByUser_UserIdAndPrimaryAccountTrue(
            Long userId
    );

    // 사용자 소유 계좌 조회
    Optional<UserAccount> findByAccountIdAndUser_UserId(
            Long accountId,
            Long userId
    );

    // 계좌 등록 여부 확인
    boolean existsByUser_UserId(
            Long userId
    );

    // 회원 탈퇴 시 계좌 전체 삭제
    void deleteByUser_UserId(
            Long userId
    );
}