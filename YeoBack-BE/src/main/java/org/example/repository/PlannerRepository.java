
package org.example.repository;

import org.example.entity.Planner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PlannerRepository extends JpaRepository<Planner, Long> {

    List<Planner> findByOwner_Email(String email);

    Optional<Planner> findByInviteCode(String inviteCode);

    List<Planner> findBySharedTrue();

    @Query("""
            SELECT DISTINCT p
            FROM Planner p
            LEFT JOIN p.plannerMembers pm
            WHERE (
                p.owner.userId = :userId
                OR pm.user.userId = :userId
            )
            AND p.endDate IS NOT NULL
            AND p.endDate < :today
            """)
    List<Planner> findCompletedPlannersByUserId(
            @Param("userId") Long userId,
            @Param("today") LocalDate today
    );
}
