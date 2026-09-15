package org.example.repository;

import org.example.entity.InvitationStatus;
import org.example.entity.PlannerInvitation;
import org.example.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlannerInvitationRepository
        extends JpaRepository<PlannerInvitation, Long> {

    // 이메일 초대 링크의 token으로 초대 조회
    Optional<PlannerInvitation> findByToken(
            String token
    );

    // 같은 token이 이미 존재하는지 확인
    boolean existsByToken(
            String token
    );

    // 앱 내부에서 내가 받은 플래너 초대
    List<PlannerInvitation> findByInviteeAndStatus(
            User invitee,
            InvitationStatus status
    );

    // 특정 플래너에서 특정 사용자를 이미 초대했는지 확인
    boolean existsByPlanner_PlannerIdAndInviteeAndStatus(
            Long plannerId,
            User invitee,
            InvitationStatus status
    );

    // 특정 이메일로 아직 대기 중인 초대가 있는지 확인
    boolean existsByPlanner_PlannerIdAndEmailAndStatus(
            Long plannerId,
            String email,
            InvitationStatus status
    );

    // 특정 플래너의 초대 목록
    List<PlannerInvitation> findByPlanner_PlannerId(
            Long plannerId
    );
}