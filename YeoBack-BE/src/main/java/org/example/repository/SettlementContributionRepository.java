package org.example.repository;

import org.example.entity.ContributionStatus;
import org.example.entity.SettlementContribution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SettlementContributionRepository
        extends JpaRepository<SettlementContribution, Long> {

    // 공동경비 전체 납부 내역
    List<SettlementContribution> findByGroup_GroupIdOrderByMember_MemberIdAsc(
            Long groupId
    );

    // 특정 멤버의 납부 내역
    Optional<SettlementContribution> findByGroup_GroupIdAndMember_MemberId(
            Long groupId,
            Long memberId
    );

    // 특정 공동경비의 납부 상태별 조회
    List<SettlementContribution> findByGroup_GroupIdAndStatus(
            Long groupId,
            ContributionStatus status
    );

    // 특정 멤버의 납부 내역 존재 여부
    boolean existsByGroup_GroupIdAndMember_MemberId(
            Long groupId,
            Long memberId
    );

    // 특정 공동경비의 참여자 수
    long countByGroup_GroupId(
            Long groupId
    );

    // 공동경비의 전체 납부 내역 삭제
    void deleteByGroup_GroupId(
            Long groupId
    );
}