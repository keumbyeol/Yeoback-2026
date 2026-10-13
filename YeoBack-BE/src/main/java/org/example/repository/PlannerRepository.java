
package org.example.repository;

import org.example.entity.Planner;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlannerRepository extends JpaRepository<Planner, Long> {

    List<Planner> findByOwner_Email(String email);

    Optional<Planner> findByInviteCode(String inviteCode);

    List<Planner> findBySharedTrue();
}
