package org.example.repository;

import org.example.entity.PlannerExpense;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlannerExpenseRepository extends JpaRepository<PlannerExpense, Long> {
    List<PlannerExpense> findByPlanner_PlannerIdOrderByItemOrderAsc(Long plannerId);
}
