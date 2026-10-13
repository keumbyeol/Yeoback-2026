
package org.example.repository;

import org.example.entity.Challenge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChallengeRepository extends JpaRepository<Challenge, Long> {

    List<Challenge> findByActiveTrueOrderByChallengeIdAsc();

    List<Challenge> findAllByOrderByChallengeIdDesc();

    long countByActiveTrue();
}
