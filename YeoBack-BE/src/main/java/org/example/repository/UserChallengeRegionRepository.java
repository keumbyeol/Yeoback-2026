
package org.example.repository;

import org.example.entity.UserChallengeRegion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserChallengeRegionRepository extends JpaRepository<UserChallengeRegion, Long> {

    List<UserChallengeRegion> findByUser_UserIdAndChallengeRegion_Challenge_ChallengeId(
            Long userId,
            Long challengeId
    );

    boolean existsByUser_UserIdAndChallengeRegion_RegionId(
            Long userId,
            Long regionId
    );

    long countByUser_UserIdAndChallengeRegion_Challenge_ChallengeId(
            Long userId,
            Long challengeId
    );

    boolean existsByChallengeRegion_RegionId(Long regionId);
}
