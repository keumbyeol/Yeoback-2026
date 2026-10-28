package org.example.repository;

import jakarta.persistence.LockModeType;
import org.example.entity.User;
import org.example.entity.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // 이메일로 사용자 조회
    Optional<User> findByEmail(String email);

    // 이메일 중복 확인
    boolean existsByEmail(String email);

    // 관리자 사용자 검색
    @Query("""
            SELECT u
            FROM User u
            WHERE (
                :keyword = ''
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(u.nickname) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (
                :role IS NULL
                OR u.role = :role
            )
            """)
    Page<User> searchAdminUsers(
            @Param("keyword") String keyword,
            @Param("role") UserRole role,
            Pageable pageable
    );

    // 계좌 등록 및 대표 계좌 변경 시 동시 요청 충돌 방지
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.userId = :userId")
    Optional<User> findByIdForUpdate(
            @Param("userId") Long userId
    );
}