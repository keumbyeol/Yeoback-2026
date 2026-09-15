package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerInvitationDto;
import org.example.entity.*;
import org.example.repository.PlannerInvitationRepository;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.example.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
public class PlannerInvitationService {

    private final PlannerInvitationRepository plannerInvitationRepository;
    private final PlannerMemberRepository plannerMemberRepository;
    private final PlannerRepository plannerRepository;
    private final UserRepository userRepository;

    // 알림
    private final NotificationService notificationService;


    // -------------------------------------------------------------------------
    // 친구를 플래너에 초대
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerInvitationDto.InvitationResponse inviteFriend(
            Long plannerId,
            String inviterEmail,
            PlannerInvitationDto.FriendInviteRequest request
    ) {

        // ---------------------------------------------------------------------
        // 플래너 조회
        // ---------------------------------------------------------------------

        Planner planner =
                plannerRepository
                        .findById(plannerId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "플래너를 찾을 수 없습니다."
                                )
                        );


        // ---------------------------------------------------------------------
        // 초대한 사용자 조회
        // ---------------------------------------------------------------------

        User inviter =
                userRepository
                        .findByEmail(inviterEmail)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "사용자를 찾을 수 없습니다."
                                )
                        );


        // ---------------------------------------------------------------------
        // OWNER인지 확인
        // ---------------------------------------------------------------------

        PlannerMember inviterMember =
                plannerMemberRepository
                        .findByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                inviterEmail
                        )
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "해당 플래너의 멤버가 아닙니다."
                                )
                        );


        if (
                inviterMember.getRole()
                        != PlannerMemberRole.OWNER
        ) {

            throw new RuntimeException(
                    "플래너 소유자만 일행을 초대할 수 있습니다."
            );
        }


        // ---------------------------------------------------------------------
        // 이메일 입력 확인
        // ---------------------------------------------------------------------

        if (
                request.getEmail() == null ||
                        request.getEmail().isBlank()
        ) {

            throw new RuntimeException(
                    "초대할 사용자의 이메일을 입력해주세요."
            );
        }


        String inviteeEmail =
                request
                        .getEmail()
                        .trim();


        // ---------------------------------------------------------------------
        // 자기 자신 초대 방지
        // ---------------------------------------------------------------------

        if (
                inviterEmail.equalsIgnoreCase(
                        inviteeEmail
                )
        ) {

            throw new RuntimeException(
                    "자기 자신을 초대할 수 없습니다."
            );
        }


        // ---------------------------------------------------------------------
        // 초대받을 사용자 조회
        // ---------------------------------------------------------------------

        User invitee =
                userRepository
                        .findByEmail(inviteeEmail)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "가입된 사용자를 찾을 수 없습니다."
                                )
                        );


        // ---------------------------------------------------------------------
        // 이미 플래너 멤버인지 확인
        // ---------------------------------------------------------------------

        boolean alreadyMember =
                plannerMemberRepository
                        .existsByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                invitee.getEmail()
                        );


        if (alreadyMember) {

            throw new RuntimeException(
                    "이미 해당 플래너에 참여하고 있는 사용자입니다."
            );
        }


        // ---------------------------------------------------------------------
        // 이미 PENDING 초대가 존재하는지 확인
        // ---------------------------------------------------------------------

        boolean alreadyInvited =
                plannerInvitationRepository
                        .existsByPlanner_PlannerIdAndInviteeAndStatus(
                                plannerId,
                                invitee,
                                InvitationStatus.PENDING
                        );


        if (alreadyInvited) {

            throw new RuntimeException(
                    "이미 초대 요청을 보낸 사용자입니다."
            );
        }


        // ---------------------------------------------------------------------
        // PlannerInvitation 생성
        // ---------------------------------------------------------------------

        PlannerInvitation invitation =
                PlannerInvitation.builder()
                        .planner(
                                planner
                        )
                        .inviter(
                                inviter
                        )
                        .invitee(
                                invitee
                        )
                        .email(
                                null
                        )
                        .token(
                                null
                        )
                        .type(
                                InvitationType.FRIEND
                        )
                        .status(
                                InvitationStatus.PENDING
                        )
                        .build();


        PlannerInvitation savedInvitation =
                plannerInvitationRepository.save(
                        invitation
                );


        // ---------------------------------------------------------------------
        // 플래너 초대 알림
        //
        // A가 B를 플래너에 초대
        // -> B에게 알림
        //
        // NotificationService에서
        // PLANNER_INVITATION은 actionStatus=PENDING
        //
        // referenceId = invitationId
        // ---------------------------------------------------------------------

        notificationService.createNotification(
                invitee,
                NotificationType.PLANNER_INVITATION,
                inviter.getNickname()
                        + "님이 '"
                        + planner.getTitle()
                        + "' 플래너에 초대했습니다.",
                savedInvitation.getInvitationId()
        );


        return toResponse(
                savedInvitation
        );
    }


    // -------------------------------------------------------------------------
    // 내가 받은 PENDING 초대 목록
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<PlannerInvitationDto.InvitationResponse> getReceivedInvitations(
            String email
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "사용자를 찾을 수 없습니다."
                                )
                        );


        return plannerInvitationRepository
                .findByInviteeAndStatus(
                        user,
                        InvitationStatus.PENDING
                )
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // -------------------------------------------------------------------------
    // 초대 수락
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerInvitationDto.InvitationResponse acceptInvitation(
            Long invitationId,
            String email
    ) {

        PlannerInvitation invitation =
                plannerInvitationRepository
                        .findById(invitationId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "초대를 찾을 수 없습니다."
                                )
                        );


        // ---------------------------------------------------------------------
        // 친구 초대인지 확인
        // ---------------------------------------------------------------------

        if (
                invitation.getType()
                        != InvitationType.FRIEND
        ) {

            throw new RuntimeException(
                    "친구 초대가 아닙니다."
            );
        }


        // ---------------------------------------------------------------------
        // 초대받은 본인인지 확인
        // ---------------------------------------------------------------------

        if (
                invitation.getInvitee() == null ||
                        !invitation
                                .getInvitee()
                                .getEmail()
                                .equalsIgnoreCase(
                                        email
                                )
        ) {

            throw new RuntimeException(
                    "이 초대를 수락할 권한이 없습니다."
            );
        }


        // ---------------------------------------------------------------------
        // PENDING 상태인지 확인
        // ---------------------------------------------------------------------

        if (
                invitation.getStatus()
                        != InvitationStatus.PENDING
        ) {

            throw new RuntimeException(
                    "이미 처리된 초대입니다."
            );
        }


        // ---------------------------------------------------------------------
        // 이미 멤버인지 다시 확인
        // ---------------------------------------------------------------------

        boolean alreadyMember =
                plannerMemberRepository
                        .existsByPlanner_PlannerIdAndUser_Email(
                                invitation
                                        .getPlanner()
                                        .getPlannerId(),
                                email
                        );


        if (alreadyMember) {

            throw new RuntimeException(
                    "이미 해당 플래너의 멤버입니다."
            );
        }


        // ---------------------------------------------------------------------
        // PlannerMember MEMBER 생성
        // ---------------------------------------------------------------------

        PlannerMember newMember =
                PlannerMember.builder()
                        .planner(
                                invitation.getPlanner()
                        )
                        .user(
                                invitation.getInvitee()
                        )
                        .role(
                                PlannerMemberRole.MEMBER
                        )
                        .build();


        plannerMemberRepository.save(
                newMember
        );


        // ---------------------------------------------------------------------
        // PlannerInvitation 상태 ACCEPTED
        // ---------------------------------------------------------------------

        invitation.accept();


        // ---------------------------------------------------------------------
        // 기존에 초대받은 사람에게 있던 알림 ACCEPTED 처리
        //
        // "OO님이 '여행' 플래너에 초대했습니다."
        //
        // PENDING -> ACCEPTED
        // isRead   -> true
        // ---------------------------------------------------------------------

        notificationService.acceptRequestNotification(
                invitation.getInvitee(),
                NotificationType.PLANNER_INVITATION,
                invitation.getInvitationId()
        );


        // ---------------------------------------------------------------------
        // 플래너 초대 수락 알림
        //
        // B가 A의 초대를 수락
        // -> A(inviter)에게 새 알림
        //
        // PLANNER_INVITATION_ACCEPTED는 일반 알림이므로
        // actionStatus = NONE
        // ---------------------------------------------------------------------

        notificationService.createNotification(
                invitation.getInviter(),
                NotificationType.PLANNER_INVITATION_ACCEPTED,
                invitation
                        .getInvitee()
                        .getNickname()
                        + "님이 '"
                        + invitation
                        .getPlanner()
                        .getTitle()
                        + "' 플래너 초대를 수락했습니다.",
                invitation.getInvitationId()
        );


        return toResponse(
                invitation
        );
    }


    // -------------------------------------------------------------------------
    // 초대 거절
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerInvitationDto.InvitationResponse rejectInvitation(
            Long invitationId,
            String email
    ) {

        PlannerInvitation invitation =
                plannerInvitationRepository
                        .findById(invitationId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "초대를 찾을 수 없습니다."
                                )
                        );


        // ---------------------------------------------------------------------
        // 친구 초대인지 확인
        // ---------------------------------------------------------------------

        if (
                invitation.getType()
                        != InvitationType.FRIEND
        ) {

            throw new RuntimeException(
                    "친구 초대가 아닙니다."
            );
        }


        // ---------------------------------------------------------------------
        // 초대받은 본인인지 확인
        // ---------------------------------------------------------------------

        if (
                invitation.getInvitee() == null ||
                        !invitation
                                .getInvitee()
                                .getEmail()
                                .equalsIgnoreCase(
                                        email
                                )
        ) {

            throw new RuntimeException(
                    "이 초대를 거절할 권한이 없습니다."
            );
        }


        // ---------------------------------------------------------------------
        // PENDING인지 확인
        // ---------------------------------------------------------------------

        if (
                invitation.getStatus()
                        != InvitationStatus.PENDING
        ) {

            throw new RuntimeException(
                    "이미 처리된 초대입니다."
            );
        }


        // ---------------------------------------------------------------------
        // PlannerInvitation 상태 REJECTED
        // ---------------------------------------------------------------------

        invitation.reject();


        // ---------------------------------------------------------------------
        // 기존 플래너 초대 알림 REJECTED 처리
        //
        // PENDING -> REJECTED
        // isRead   -> true
        //
        // 초대한 사람에게 별도의 거절 알림은 현재 생성하지 않음
        // ---------------------------------------------------------------------

        notificationService.rejectRequestNotification(
                invitation.getInvitee(),
                NotificationType.PLANNER_INVITATION,
                invitation.getInvitationId()
        );


        return toResponse(
                invitation
        );
    }


    // -------------------------------------------------------------------------
    // Entity -> DTO
    // -------------------------------------------------------------------------

    private PlannerInvitationDto.InvitationResponse toResponse(
            PlannerInvitation invitation
    ) {

        String inviteeEmail =
                invitation.getInvitee() != null
                        ? invitation
                          .getInvitee()
                          .getEmail()
                        : invitation.getEmail();


        return new PlannerInvitationDto.InvitationResponse(
                invitation.getInvitationId(),

                invitation
                        .getPlanner()
                        .getPlannerId(),

                invitation
                        .getPlanner()
                        .getTitle(),

                invitation
                        .getInviter()
                        .getEmail(),

                invitation
                        .getInviter()
                        .getNickname(),

                inviteeEmail,

                invitation.getType(),

                invitation.getStatus(),

                invitation.getCreatedAt(),

                invitation.getExpiresAt()
        );
    }
}