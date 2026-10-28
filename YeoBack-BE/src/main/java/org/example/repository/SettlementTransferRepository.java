package org.example.repository;

import org.example.entity.SettlementTransfer;
import org.example.entity.SettlementTransferStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SettlementTransferRepository
        extends JpaRepository<SettlementTransfer, Long> {

    // 특정 지출의 전체 송금 내역
    List<SettlementTransfer> findByExpense_ExpenseIdOrderBySender_MemberIdAsc(
            Long expenseId
    );

    // 특정 지출의 특정 송금자 조회
    Optional<SettlementTransfer> findByExpense_ExpenseIdAndSender_MemberId(
            Long expenseId,
            Long memberId
    );

    // 내가 송금해야 하는 내역
    List<SettlementTransfer> findBySender_MemberId(
            Long memberId
    );

    // 내가 송금받아야 하는 내역
    List<SettlementTransfer> findByReceiver_MemberId(
            Long memberId
    );

    // 특정 상태의 송금 내역
    List<SettlementTransfer> findByExpense_ExpenseIdAndStatus(
            Long expenseId,
            SettlementTransferStatus status
    );

    // 송금 내역 존재 여부
    boolean existsByExpense_ExpenseIdAndSender_MemberId(
            Long expenseId,
            Long memberId
    );

    // 특정 지출의 송금 내역 전체 삭제
    void deleteByExpense_ExpenseId(
            Long expenseId
    );
}