package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerMemberDto;
import org.example.entity.PlannerMember;
import org.example.entity.PlannerMemberRole;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PlannerMemberService {

    private final PlannerMemberRepository plannerMemberRepository;
    private final PlannerRepository plannerRepository;


    // -------------------------------------------------------------------------
    // 플래너 멤버 목록 조회
    // -------------------------------------------------------------------------

    public List<PlannerMemberDto.MemberResponse> getMembers(
            Long plannerId,
            String requesterEmail
    ) {

        // 존재하는 플래너인지 확인
        if (!plannerRepository.existsById(plannerId)) {
            throw new IllegalArgumentException("존재하지 않는 플래너입니다.");
        }

        // 요청한 사용자도 해당 플래너의 멤버여야 함
        if (!plannerMemberRepository
                .existsByPlanner_PlannerIdAndUser_Email(
                        plannerId,
                        requesterEmail
                )) {

            throw new IllegalArgumentException(
                    "해당 플래너의 멤버가 아닙니다."
            );
        }

        return plannerMemberRepository
                .findByPlanner_PlannerId(plannerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // -------------------------------------------------------------------------
    // OWNER가 멤버 내보내기
    // -------------------------------------------------------------------------

    @Transactional
    public void removeMember(
            Long plannerId,
            Long memberId,
            String requesterEmail
    ) {

        // 존재하는 플래너인지 확인
        if (!plannerRepository.existsById(plannerId)) {
            throw new IllegalArgumentException(
                    "존재하지 않는 플래너입니다."
            );
        }


        // 요청한 사람 조회
        PlannerMember requester =
                plannerMemberRepository
                        .findByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                requesterEmail
                        )
                        .orElseThrow(
                                () -> new IllegalArgumentException(
                                        "해당 플래너의 멤버가 아닙니다."
                                )
                        );


        // OWNER만 다른 멤버를 내보낼 수 있음
        if (requester.getRole() != PlannerMemberRole.OWNER) {
            throw new IllegalArgumentException(
                    "플래너 소유자만 일행을 내보낼 수 있습니다."
            );
        }


        // 내보낼 멤버 조회
        PlannerMember target =
                plannerMemberRepository
                        .findById(memberId)
                        .orElseThrow(
                                () -> new IllegalArgumentException(
                                        "존재하지 않는 멤버입니다."
                                )
                        );


        // 해당 memberId가 다른 플래너의 멤버일 수도 있으므로 검사
        if (!target
                .getPlanner()
                .getPlannerId()
                .equals(plannerId)) {

            throw new IllegalArgumentException(
                    "해당 플래너의 멤버가 아닙니다."
            );
        }


        // OWNER는 추방 불가
        if (target.getRole() == PlannerMemberRole.OWNER) {
            throw new IllegalArgumentException(
                    "플래너 소유자는 내보낼 수 없습니다."
            );
        }


        plannerMemberRepository.delete(target);
    }


    // -------------------------------------------------------------------------
    // MEMBER가 플래너 나가기
    // -------------------------------------------------------------------------

    @Transactional
    public void leavePlanner(
            Long plannerId,
            String email
    ) {

        if (!plannerRepository.existsById(plannerId)) {
            throw new IllegalArgumentException(
                    "존재하지 않는 플래너입니다."
            );
        }


        PlannerMember member =
                plannerMemberRepository
                        .findByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                email
                        )
                        .orElseThrow(
                                () -> new IllegalArgumentException(
                                        "해당 플래너의 멤버가 아닙니다."
                                )
                        );


        // OWNER는 그냥 나갈 수 없음
        if (member.getRole() == PlannerMemberRole.OWNER) {
            throw new IllegalArgumentException(
                    "플래너 소유자는 플래너에서 나갈 수 없습니다."
            );
        }


        plannerMemberRepository.delete(member);
    }


    // -------------------------------------------------------------------------
    // Entity -> DTO
    // -------------------------------------------------------------------------

    private PlannerMemberDto.MemberResponse toResponse(
            PlannerMember member
    ) {

        return new PlannerMemberDto.MemberResponse(
                member.getMemberId(),
                member.getUser().getUserId(),
                member.getUser().getEmail(),
                member.getUser().getNickname(),
                member.getUser().getProfileImage(),
                member.getRole()
        );
    }
}