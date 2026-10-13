package org.example.repository;

import org.example.entity.Checklist;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChecklistRepository extends JpaRepository<Checklist, Long> {
    boolean existsByPlanner_PlannerId(Long plannerId);
    List<Checklist> findByPlanner_PlannerIdAndDeletedFalseOrderBySortOrderAscChecklistIdAsc(Long plannerId);
    Optional<Checklist> findByChecklistIdAndPlanner_PlannerIdAndDeletedFalse(Long checklistId, Long plannerId);
}
