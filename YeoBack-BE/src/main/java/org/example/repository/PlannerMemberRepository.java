package org.example.repository;

import org.example.entity.PlannerMember;
import org.example.entity.PlannerMemberRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlannerMemberRepository
        extends JpaRepository<PlannerMember, Long> {

    // 해당 사용자가 플래너 멤버인지 확인
    boolean existsByPlanner_PlannerIdAndUser_Email(
            Long plannerId,
            String email
    );

    // 특정 플래너의 특정 멤버 조회
    Optional<PlannerMember> findByPlanner_PlannerIdAndUser_Email(
            Long plannerId,
            String email
    );

    // 플래너의 전체 멤버
    List<PlannerMember> findByPlanner_PlannerId(
            Long plannerId
    );

    // 사용자가 참여하고 있는 플래너
    List<PlannerMember> findByUser_Email(
            String email
    );

    // 특정 권한의 멤버 조회
    List<PlannerMember> findByPlanner_PlannerIdAndRole(
            Long plannerId,
            PlannerMemberRole role
    );

    // 멤버 삭제
    void deleteByPlanner_PlannerIdAndUser_Email(
            Long plannerId,
            String email
    );

    // 활동 로그 조회 및 기록 시 사용자 ID로 멤버 여부 확인
    boolean existsByPlanner_PlannerIdAndUser_UserId(
            Long plannerId,
            Long userId
    );

    // =========================================================
    // 정산 기능 추가 메서드
    // =========================================================

    // 특정 플래너에 속한 멤버 ID로 조회
    Optional<PlannerMember> findByPlanner_PlannerIdAndMemberId(
            Long plannerId,
            Long memberId
    );

    // 특정 플래너에 해당 멤버가 존재하는지 확인
    boolean existsByPlanner_PlannerIdAndMemberId(
            Long plannerId,
            Long memberId
    );

    List<PlannerMember> findByUser_UserId(Long userId);
}