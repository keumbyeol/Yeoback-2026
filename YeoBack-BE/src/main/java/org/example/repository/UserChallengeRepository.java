
package org.example.repository;

import org.example.entity.UserChallenge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserChallengeRepository extends JpaRepository<UserChallenge, Long> {

    Optional<UserChallenge> findByUser_UserIdAndChallenge_ChallengeId(
            Long userId,
            Long challengeId
    );

    List<UserChallenge> findByUser_UserIdAndCompletedAtIsNotNull(
            Long userId
    );

    long countByUser_UserIdAndCompletedAtIsNotNull(
            Long userId
    );
}
