
package org.example.repository;

import org.example.entity.ChallengeRegion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChallengeRegionRepository extends JpaRepository<ChallengeRegion, Long> {

    List<ChallengeRegion> findByChallenge_ChallengeIdOrderByDisplayOrderAsc(
            Long challengeId
    );

    Optional<ChallengeRegion> findByChallenge_ChallengeIdAndRegionCode(
            Long challengeId,
            String regionCode
    );

    boolean existsByChallenge_ChallengeIdAndRegionCode(
            Long challengeId,
            String regionCode
    );
}
