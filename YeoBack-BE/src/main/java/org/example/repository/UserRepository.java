
package org.example.repository;

import org.example.entity.User;
import org.example.entity.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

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
}
