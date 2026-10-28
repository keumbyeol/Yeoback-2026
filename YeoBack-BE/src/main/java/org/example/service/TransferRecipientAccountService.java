package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.TransferRecipientAccountDto;
import org.example.entity.PlannerMember;
import org.example.entity.SettlementTransfer;
import org.example.entity.SettlementTransferStatus;
import org.example.entity.UserAccount;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.SettlementTransferRepository;
import org.example.repository.UserAccountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransferRecipientAccountService {

    private final PlannerMemberRepository plannerMemberRepository;
    private final SettlementTransferRepository settlementTransferRepository;
    private final UserAccountRepository userAccountRepository;
    private final AccountEncryptionService accountEncryptionService;

    @Transactional(readOnly = true)
    public TransferRecipientAccountDto getRecipientAccount(
            String email,
            Long plannerId,
            Long transferId
    ) {
        // 1. 현재 사용자가 해당 여행의 멤버인지 확인
        PlannerMember currentMember = plannerMemberRepository
                .findByPlanner_PlannerIdAndUser_Email(plannerId, email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "해당 여행에 참여한 사용자만 송금할 수 있습니다."
                ));

        // 2. 송금 내역 조회
        SettlementTransfer transfer = settlementTransferRepository
                .findById(transferId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "송금 내역을 찾을 수 없습니다."
                ));

        // 3. 해당 여행의 송금 내역인지 확인
        Long senderMemberId = transfer.getSender().getMemberId();
        Long receiverMemberId = transfer.getReceiver().getMemberId();

        boolean senderInPlanner = plannerMemberRepository
                .existsByPlanner_PlannerIdAndMemberId(
                        plannerId, senderMemberId
                );

        boolean receiverInPlanner = plannerMemberRepository
                .existsByPlanner_PlannerIdAndMemberId(
                        plannerId, receiverMemberId
                );

        if (!senderInPlanner || !receiverInPlanner) {
            throw new IllegalArgumentException(
                    "해당 여행의 송금 내역이 아닙니다."
            );
        }

        // 4. 현재 사용자가 실제 송금자인지 확인
        if (!currentMember.getMemberId().equals(senderMemberId)) {
            throw new IllegalArgumentException(
                    "본인이 송금해야 하는 내역만 조회할 수 있습니다."
            );
        }

        // 5. 정산 대기 상태인지 확인
        if (transfer.getStatus() != SettlementTransferStatus.PENDING) {
            throw new IllegalArgumentException(
                    "이미 정산이 완료된 내역입니다."
            );
        }

        // 6. 수취인 사용자 ID 조회
        Long receiverUserId = transfer
                .getReceiver()
                .getUser()
                .getUserId();

        // 7. 수취인의 대표 계좌 조회
        UserAccount account = userAccountRepository
                .findByUser_UserIdAndPrimaryAccountTrue(receiverUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "받는 사람이 대표 계좌를 등록하지 않았습니다."
                ));

        // 8. 계좌번호 복호화
        String accountNumber = accountEncryptionService.decrypt(
                account.getAccountNumber()
        );

        // 9. 송금 정보 반환
        return new TransferRecipientAccountDto(
                account.getBankName(),
                accountNumber,
                account.getAccountHolder(),
                transfer.getAmount()
        );
    }
}