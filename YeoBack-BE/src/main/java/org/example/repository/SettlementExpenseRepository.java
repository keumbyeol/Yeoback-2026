package org.example.repository;

import org.example.entity.SettlementExpense;
import org.example.entity.SettlementExpenseType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SettlementExpenseRepository
        extends JpaRepository<SettlementExpense, Long> {

    // 플래너의 전체 정산 지출 내역
    List<SettlementExpense> findByPlanner_PlannerIdOrderByCreatedAtDesc(
            Long plannerId
    );

    // 지출 유형별 조회
    List<SettlementExpense> findByPlanner_PlannerIdAndExpenseTypeOrderByCreatedAtDesc(
            Long plannerId,
            SettlementExpenseType expenseType
    );

    // 특정 플래너의 특정 지출 조회
    Optional<SettlementExpense> findByExpenseIdAndPlanner_PlannerId(
            Long expenseId,
            Long plannerId
    );

    // 특정 선결제자가 결제한 지출 조회
    List<SettlementExpense> findByPlanner_PlannerIdAndPayer_MemberId(
            Long plannerId,
            Long memberId
    );

    // 플래너의 정산 지출 건수
    long countByPlanner_PlannerId(
            Long plannerId
    );

    // 플래너의 정산 지출 전체 삭제
    void deleteByPlanner_PlannerId(
            Long plannerId
    );
}