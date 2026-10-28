package org.example.repository;

import org.example.entity.SettlementExpenseShare;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SettlementExpenseShareRepository
        extends JpaRepository<SettlementExpenseShare, Long> {

    // 특정 지출의 정산 참여자 전체 조회
    List<SettlementExpenseShare> findByExpense_ExpenseIdOrderByMember_MemberIdAsc(
            Long expenseId
    );

    // 특정 지출의 특정 참여자 조회
    Optional<SettlementExpenseShare> findByExpense_ExpenseIdAndMember_MemberId(
            Long expenseId,
            Long memberId
    );

    // 특정 멤버가 참여한 정산 내역
    List<SettlementExpenseShare> findByMember_MemberId(
            Long memberId
    );

    // 특정 지출에 참여한 멤버 수
    long countByExpense_ExpenseId(
            Long expenseId
    );

    // 특정 지출의 정산 참여자 전체 삭제
    void deleteByExpense_ExpenseId(
            Long expenseId
    );
}