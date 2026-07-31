package org.example.repository;

import org.example.entity.TravelDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TravelDetailRepository extends JpaRepository<TravelDetail, Long> {
    List<TravelDetail> findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(Long plannerId);
}