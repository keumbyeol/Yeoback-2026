
package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SettlementNotificationSyncService {

    private final SettlementPaymentRequestRepository requests;
    private final NotificationRepository notifications;
    private final NotificationService notificationService;

    @Transactional
    public SettlementPaymentRequest request(
            Long plannerId,
            SettlementPaymentRequest.Kind kind,
            Long targetId,
            User sender,
            User receiver,
            long amount,
            String description
    ) {
        List<SettlementPaymentRequest> pending =
                requests.findByPlannerIdAndKindAndTargetIdAndState(
                        plannerId,
                        kind,
                        targetId,
                        SettlementPaymentRequest.State.PENDING
                );

        // 중복 클릭 시 재알림 방지
        if (!pending.isEmpty()) {
            return pending.get(0);
        }

        SettlementPaymentRequest request =
                requests.save(new SettlementPaymentRequest(
                        plannerId,
                        kind,
                        targetId,
                        sender.getUserId(),
                        receiver.getUserId(),
                        amount
                ));

        // 이메일 앞부분 대신 사용자 닉네임 사용
        String senderName = sender.getNickname();

        NotificationType type =
                kind == SettlementPaymentRequest.Kind.TRANSFER
                        ? NotificationType.SETTLEMENT_TRANSFER_REQUEST
                        : NotificationType.GROUP_CONTRIBUTION_REQUEST;

        Notification notification =
                notificationService.createNotification(
                        receiver,
                        type,
                        senderName + "님이 " + description + " "
                                + String.format("%,d", amount)
                                + "원의 송금을 요청했습니다. 입금 내역을 확인해 주세요.",
                        request.getId()
                );

        request.linkNotification(notification.getNotificationId());

        return request;
    }

    @Transactional
    public void complete(
            Long plannerId,
            SettlementPaymentRequest.Kind kind,
            Long targetId,
            User receiver,
            String description,
            long newlyConfirmedAmount
    ) {
        List<SettlementPaymentRequest> pending =
                requests.findByPlannerIdAndKindAndTargetIdAndState(
                        plannerId,
                        kind,
                        targetId,
                        SettlementPaymentRequest.State.PENDING
                );

        for (SettlementPaymentRequest request : pending) {
            if (newlyConfirmedAmount < request.getAmount()) {
                continue;
            }

            request.accept();

            notifications.findById(request.getNotificationId())
                    .ifPresent(Notification::accept);

            notificationService.createNotification(
                    findSender(request),
                    kind == SettlementPaymentRequest.Kind.TRANSFER
                            ? NotificationType.SETTLEMENT_TRANSFER_ACCEPTED
                            : NotificationType.GROUP_CONTRIBUTION_ACCEPTED,
                    receiver.getNickname()
                            + "님이 " + description
                            + " 입금을 확인했습니다.",
                    request.getId()
            );
        }
    }

    @Transactional
    public void cancelPending(
            Long plannerId,
            SettlementPaymentRequest.Kind kind,
            Long targetId
    ) {
        for (SettlementPaymentRequest request :
                requests.findByPlannerIdAndKindAndTargetIdAndState(
                        plannerId,
                        kind,
                        targetId,
                        SettlementPaymentRequest.State.PENDING
                )) {

            request.cancel();

            notifications.findById(request.getNotificationId())
                    .ifPresent(Notification::reject);
        }
    }

    private final UserRepository users;

    private User findSender(SettlementPaymentRequest request) {
        return users.findById(request.getSenderUserId())
                .orElseThrow(
                        () -> new IllegalStateException(
                                "송금자를 찾을 수 없습니다."
                        )
                );
    }

    @Transactional
    public void reject(
            SettlementPaymentRequest request,
            User receiver
    ) {
        if (request.getState()
                != SettlementPaymentRequest.State.PENDING) {
            throw new IllegalStateException(
                    "이미 처리된 송금 요청입니다."
            );
        }

        request.reject();

        notifications.findById(request.getNotificationId())
                .ifPresent(Notification::reject);

        notificationService.createNotification(
                findSender(request),
                request.getKind()
                        == SettlementPaymentRequest.Kind.TRANSFER
                        ? NotificationType.SETTLEMENT_TRANSFER_REJECTED
                        : NotificationType.GROUP_CONTRIBUTION_REJECTED,
                receiver.getNickname()
                        + "님이 송금 요청을 거절했습니다. "
                        + "입금 내역을 확인해 주세요.",
                request.getId()
        );
    }
}
