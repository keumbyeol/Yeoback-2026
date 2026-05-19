package org.example.repository;

import org.example.entity.TravelGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TravelGroupRepository extends JpaRepository<TravelGroup, Long> {
    Optional<TravelGroup> findByTravel_TravelIdAndUser_LoginId(Long travelId, String loginId);
    boolean existsByTravel_TravelIdAndUser_LoginId(Long travelId, String loginId);
}
