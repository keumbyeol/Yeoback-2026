package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.SettlementDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service @RequiredArgsConstructor
public class SettlementPaymentWorkflowService {
    private final SettlementService settlementService;
    private final SettlementNotificationSyncService sync;
    private final SettlementPaymentRequestRepository requests;
    private final PlannerMemberRepository members;
    private final SettlementTransferRepository transfers;
    private final SettlementContributionRepository contributions;
    private final SettlementGroupRepository groups;
    private final NotificationRepository notifications;

    private PlannerMember member(Long plannerId,String email){
        return members.findByPlanner_PlannerIdAndUser_Email(plannerId,email)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.FORBIDDEN,"여행 멤버가 아닙니다."));
    }
    @Transactional
    public Long sendTransfer(Long plannerId,Long transferId,String email){
        PlannerMember sender=member(plannerId,email);
        SettlementTransfer t=transfers.findById(transferId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"송금 내역이 없습니다."));
        if(!t.getExpense().getPlanner().getPlannerId().equals(plannerId) ||
                !t.getSender().getMemberId().equals(sender.getMemberId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"송금 요청 권한이 없습니다.");
        if(t.getStatus()==SettlementTransferStatus.COMPLETED)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"이미 정산이 완료되었습니다.");
        return sync.request(plannerId,SettlementPaymentRequest.Kind.TRANSFER,transferId,
                sender.getUser(),t.getReceiver().getUser(),t.getAmount(),t.getExpense().getTitle()).getId();
    }
    @Transactional
    public Long sendContribution(Long plannerId,Long contributionId,String email){
        PlannerMember sender=member(plannerId,email);
        SettlementGroup group=groups.findByPlanner_PlannerId(plannerId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"공동경비가 없습니다."));
        SettlementContribution c=contributions.findById(contributionId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"납부 내역이 없습니다."));
        if(!c.getGroup().getGroupId().equals(group.getGroupId()) ||
                !c.getMember().getMemberId().equals(sender.getMemberId()) ||
                group.getManager().getMemberId().equals(sender.getMemberId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"송금 요청 권한이 없습니다.");
        long remaining=c.getRequiredAmount()-c.getPaidAmount();
        if(remaining<=0)throw new ResponseStatusException(HttpStatus.CONFLICT,"이미 납부했습니다.");
        return sync.request(plannerId,SettlementPaymentRequest.Kind.CONTRIBUTION,contributionId,
                sender.getUser(),group.getManager().getUser(),remaining,group.getGroupName()).getId();
    }
    private SettlementPaymentRequest pending(Long notificationId,String email){
        SettlementPaymentRequest r=requests.findByNotificationId(notificationId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"정산 요청 알림이 아닙니다."));
        Notification n=notifications.findById(notificationId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"알림이 없습니다."));
        if(!n.getUser().getEmail().equals(email))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"본인에게 온 알림만 처리할 수 있습니다.");
        if(r.getState()!=SettlementPaymentRequest.State.PENDING)
            throw new ResponseStatusException(HttpStatus.CONFLICT,"이미 처리된 요청입니다.");
        return r;
    }
    @Transactional
    public void accept(Long notificationId,String email){
        SettlementPaymentRequest r=pending(notificationId,email);
        if(r.getKind()==SettlementPaymentRequest.Kind.TRANSFER){
            settlementService.confirmTransfer(r.getPlannerId(),r.getTargetId(),email);
        }else{
            SettlementContribution c=contributions.findById(r.getTargetId())
                    .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"납부 내역이 없습니다."));
            long updated=c.getPaidAmount()+r.getAmount();
            if(updated>c.getRequiredAmount())
                throw new ResponseStatusException(HttpStatus.CONFLICT,"요청 금액이 남은 분담금을 초과합니다.");
            SettlementDto.ConfirmContributionRequest body=SettlementDto.ConfirmContributionRequest.builder()
                    .paidAmount(updated).build();
            settlementService.confirmContribution(r.getPlannerId(),r.getTargetId(),email,body);
        }
    }
    @Transactional
    public void reject(Long notificationId,String email){
        SettlementPaymentRequest r=pending(notificationId,email);
        sync.reject(r,notifications.findById(notificationId).orElseThrow().getUser());
    }
}
