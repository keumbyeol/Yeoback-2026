package org.example.repository;

import org.example.entity.PlannerExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PlannerExpenseRepository extends JpaRepository<PlannerExpense, Long> {
    List<PlannerExpense> findByPlanner_PlannerIdOrderByItemOrderAsc(Long plannerId);
    Optional<PlannerExpense> findByDetailId(Long detailId);
}
