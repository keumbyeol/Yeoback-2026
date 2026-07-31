package org.example.repository;

import org.example.entity.TravelGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TravelGroupRepository extends JpaRepository<TravelGroup, Long> {
    Optional<TravelGroup> findByPlanner_PlannerIdAndUser_Email(Long plannerId, String email);
    boolean existsByPlanner_PlannerIdAndUser_Email(Long plannerId, String email);
    List<TravelGroup> findByPlanner_PlannerId(Long plannerId);
    List<TravelGroup> findByUser_Email(String email);
    void deleteByPlanner_PlannerIdAndUser_Email(Long plannerId, String email);
}