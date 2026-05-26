package org.example.repository;

import org.example.entity.TravelDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TravelDetailRepository extends JpaRepository<TravelDetail, Long> {
    List<TravelDetail> findByTravel_TravelIdOrderByDayNumberAscTravelOrderAsc(Long travelId);
    List<TravelDetail> findByTravel_TravelIdAndIsAiGeneratedOrderByDayNumberAscTravelOrderAsc(Long travelId, boolean isAiGenerated);
    void deleteByTravel_TravelIdAndIsAiGenerated(Long travelId, boolean isAiGenerated);
}
