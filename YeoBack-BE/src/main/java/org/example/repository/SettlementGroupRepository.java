package org.example.repository;

import org.example.entity.SettlementGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SettlementGroupRepository
        extends JpaRepository<SettlementGroup, Long> {

    // 특정 플래너의 공동경비 조회
    Optional<SettlementGroup> findByPlanner_PlannerId(
            Long plannerId
    );

    // 공동경비 생성 여부 확인
    boolean existsByPlanner_PlannerId(
            Long plannerId
    );

    // 공동경비 삭제
    void deleteByPlanner_PlannerId(
            Long plannerId
    );
}