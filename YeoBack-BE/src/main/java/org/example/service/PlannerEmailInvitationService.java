package org.example.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerInvitationDto;
import org.example.entity.*;
import org.example.repository.PlannerInvitationRepository;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.example.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.UnsupportedEncodingException;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PlannerEmailInvitationService {

    private final PlannerInvitationRepository invitationRepository;
    private final PlannerMemberRepository memberRepository;
    private final PlannerRepository plannerRepository;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;
    private final NotificationService notificationService;

    @Value("${spring.mail.username}")
    private String senderEmail;

    // Expo Web의 실제 로컬 포트에 맞게 환경변수 설정 가능
    @Value("${app.invitation.frontend-url:http://localhost:8081}")
    private String frontendUrl;

    @Transactional
    public PlannerInvitationDto.InvitationResponse sendInvitation(
            Long plannerId, String inviterEmail, PlannerInvitationDto.FriendInviteRequest request
    ) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new IllegalArgumentException("플래너를 찾을 수 없습니다."));
        User inviter = userRepository.findByEmail(inviterEmail)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        PlannerMember inviterMember = memberRepository
                .findByPlanner_PlannerIdAndUser_Email(plannerId, inviterEmail)
                .orElseThrow(() -> new IllegalArgumentException("해당 플래너의 멤버가 아닙니다."));
        if (inviterMember.getRole() != PlannerMemberRole.OWNER) {
            throw new IllegalArgumentException("플래너 소유자만 일행을 초대할 수 있습니다.");
        }

        if (request == null || request.getEmail() == null || request.getEmail().isBlank()) {
            throw new IllegalArgumentException("초대할 이메일을 입력해주세요.");
        }
        String recipientEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (!recipientEmail.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("올바른 이메일 주소를 입력해주세요.");
        }
        if (inviterEmail.equalsIgnoreCase(recipientEmail)) {
            throw new IllegalArgumentException("자기 자신을 초대할 수 없습니다.");
        }
        if (memberRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, recipientEmail)) {
            throw new IllegalArgumentException("이미 해당 플래너에 참여하고 있는 사용자입니다.");
        }
        if (invitationRepository.existsByPlanner_PlannerIdAndEmailAndStatus(
                plannerId, recipientEmail, InvitationStatus.PENDING)) {
            throw new IllegalArgumentException("이미 이메일 초대를 보낸 사용자입니다.");
        }

        // 이메일 초대는 비회원도 대상이므로 invitee를 필수로 조회하지 않습니다.
        User invitee = userRepository.findByEmail(recipientEmail).orElse(null);
        if (invitee != null && invitationRepository.existsByPlanner_PlannerIdAndInviteeAndStatus(
                plannerId, invitee, InvitationStatus.PENDING)) {
            throw new IllegalArgumentException("이미 초대 요청을 보낸 사용자입니다.");
        }

        String token = UUID.randomUUID().toString();
        while (invitationRepository.existsByToken(token)) {
            token = UUID.randomUUID().toString();
        }

        PlannerInvitation invitation = PlannerInvitation.builder()
                .planner(planner)
                .inviter(inviter)
                .invitee(invitee)
                .email(recipientEmail)
                .token(token)
                .type(InvitationType.EMAIL)
                .status(InvitationStatus.PENDING)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();

        // 발송 오류 시 저장되지 않도록 메일을 먼저 발송합니다.
        // SMTP와 DB는 단일 트랜잭션이 아니므로 발송 후 DB 오류 가능성은 남습니다.
        String link = frontendUrl.replaceAll("/+$", "") + "/invite/accept?token=" + token;
        sendMail(recipientEmail, inviter.getNickname(), planner.getTitle(), link);
        PlannerInvitation saved = invitationRepository.save(invitation);

        // 기존 친구 초대 알림은 건드리지 않습니다. 가입 회원에게만 내부 알림을 생성합니다.
        if (invitee != null) {
            notificationService.createNotification(
                    invitee,
                    NotificationType.PLANNER_INVITATION,
                    inviter.getNickname() + "님이 '" + planner.getTitle() + "' 플래너에 초대했습니다.",
                    saved.getInvitationId()
            );
        }
        return toResponse(saved);
    }

    private void sendMail(String recipient, String inviterNickname, String plannerTitle, String link) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(new InternetAddress(senderEmail, "여백", "UTF-8"));
            helper.setTo(recipient);
            helper.setSubject("[여백] 여행 플래너 초대");
            helper.setText("안녕하세요. 여백입니다.\n\n"
                    + inviterNickname + "님이 '" + plannerTitle + "' 여행에 초대했습니다.\n\n"
                    + "아래 주소를 눌러 초대를 확인해주세요.\n" + link + "\n\n"
                    + "여백 계정이 없다면 회원가입 후 로그인하시면 됩니다.\n"
                    + "초대 링크는 7일 동안 유효합니다.\n"
                    + "초대받은 이메일 주소로 가입하거나 로그인해야 수락할 수 있습니다.\n\n"
                    + "본인이 요청하지 않은 초대라면 이 메일을 무시해주세요.", false);
            mailSender.send(message);
        } catch (MessagingException | UnsupportedEncodingException | MailException e) {
            throw new IllegalStateException("초대 메일을 발송하지 못했습니다.", e);
        }
    }

    // 비로그인 상태에서도 표시할 수 있는 최소 정보만 반환 (토큰 유효성 검증)
    @Transactional(readOnly = true)
    public EmailInvitationPreview preview(String token) {
        PlannerInvitation invitation = getEmailInvitation(token);
        return new EmailInvitationPreview(
                invitation.getPlanner().getTitle(),
                invitation.getInviter().getNickname(),
                invitation.getStatus().name(),
                invitation.getExpiresAt()
        );
    }

    @Transactional
    public PlannerInvitationDto.InvitationResponse accept(String token, String loginEmail) {
        PlannerInvitation invitation = getEmailInvitation(token);
        ensurePending(invitation);

        if (!invitation.getEmail().equalsIgnoreCase(loginEmail)) {
            throw new IllegalArgumentException("초대받은 이메일 계정으로 로그인해주세요.");
        }
        User user = userRepository.findByEmail(loginEmail)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        Long plannerId = invitation.getPlanner().getPlannerId();
        if (memberRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, loginEmail)) {
            throw new IllegalArgumentException("이미 해당 플래너의 멤버입니다.");
        }
        memberRepository.save(PlannerMember.builder()
                .planner(invitation.getPlanner())
                .user(user)
                .role(PlannerMemberRole.MEMBER)
                .build());
        invitation.accept();

        if (invitation.getInvitee() != null) {
            notificationService.acceptRequestNotification(
                    user, NotificationType.PLANNER_INVITATION, invitation.getInvitationId());
        }
        notificationService.createNotification(
                invitation.getInviter(),
                NotificationType.PLANNER_INVITATION_ACCEPTED,
                user.getNickname() + "님이 '" + invitation.getPlanner().getTitle()
                        + "' 플래너 초대를 수락했습니다.",
                invitation.getInvitationId()
        );
        return toResponse(invitation);
    }

    @Transactional
    public PlannerInvitationDto.InvitationResponse reject(String token, String loginEmail) {
        PlannerInvitation invitation = getEmailInvitation(token);
        ensurePending(invitation);
        if (!invitation.getEmail().equalsIgnoreCase(loginEmail)) {
            throw new IllegalArgumentException("초대받은 이메일 계정으로 로그인해주세요.");
        }
        invitation.reject();
        if (invitation.getInvitee() != null) {
            notificationService.rejectRequestNotification(
                    invitation.getInvitee(), NotificationType.PLANNER_INVITATION,
                    invitation.getInvitationId());
        }
        return toResponse(invitation);
    }

    private PlannerInvitation getEmailInvitation(String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("초대 링크가 올바르지 않습니다.");
        }
        PlannerInvitation invitation = invitationRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("초대 링크를 찾을 수 없습니다."));
        if (invitation.getType() != InvitationType.EMAIL) {
            throw new IllegalArgumentException("이메일 초대 링크가 아닙니다.");
        }
        return invitation;
    }

    private void ensurePending(PlannerInvitation invitation) {
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalArgumentException("이미 처리된 초대입니다.");
        }
        if (invitation.getExpiresAt() != null
                && !invitation.getExpiresAt().isAfter(LocalDateTime.now())) {
            invitation.expire();
            throw new IllegalArgumentException("만료된 초대입니다.");
        }
    }

    private PlannerInvitationDto.InvitationResponse toResponse(PlannerInvitation invitation) {
        return new PlannerInvitationDto.InvitationResponse(
                invitation.getInvitationId(),
                invitation.getPlanner().getPlannerId(),
                invitation.getPlanner().getTitle(),
                invitation.getInviter().getEmail(),
                invitation.getInviter().getNickname(),
                invitation.getEmail(),
                invitation.getType(),
                invitation.getStatus(),
                invitation.getCreatedAt(),
                invitation.getExpiresAt()
        );
    }

    public record EmailInvitationPreview(
            String plannerTitle, String inviterNickname, String status, LocalDateTime expiresAt
    ) {}
}
