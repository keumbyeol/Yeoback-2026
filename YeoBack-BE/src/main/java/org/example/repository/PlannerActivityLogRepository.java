package org.example.repository;

import org.example.entity.PlannerActivityLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlannerActivityLogRepository
        extends JpaRepository<PlannerActivityLog, Long> {

    List<PlannerActivityLog>
    findByPlanner_PlannerIdOrderByCreatedAtDescLogIdDesc(
            Long plannerId,
            Pageable pageable
    );

    void deleteByPlanner_PlannerId(Long plannerId);
}