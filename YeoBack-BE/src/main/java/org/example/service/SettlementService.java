package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.SettlementDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SettlementService {
    private final PlannerRepository plannerRepository;
    private final PlannerMemberRepository memberRepository;
    private final SettlementGroupRepository groupRepository;
    private final SettlementContributionRepository contributionRepository;
    private final SettlementExpenseRepository expenseRepository;
    private final SettlementExpenseShareRepository shareRepository;
    private final SettlementTransferRepository transferRepository;
    private final UserAccountRepository accountRepository;
    private final AccountEncryptionService accountEncryptionService;
    private final TossDeepLinkService tossDeepLinkService;
    private final PlannerActivityLogService activityLogService;
    private final SettlementNotificationSyncService settlementNotificationSyncService;

    // ===== 공동경비 =====
    @Transactional
    public SettlementDto.GroupResponse createGroup(Long plannerId, String email, SettlementDto.CreateGroupRequest req) {
        PlannerMember actor = requireMember(plannerId, email);
        if (groupRepository.existsByPlanner_PlannerId(plannerId)) bad("이미 공동경비가 존재합니다.");
        if (req == null) bad("요청 내용이 없습니다.");
        positive(req.getTargetAmount(), "목표 금액");
        String name = nonBlank(req.getGroupName(), "공동경비 이름");
        PlannerMember manager = resolveMemberOrOwner(plannerId, req.getManagerMemberId());
        requirePrimaryAccount(manager);
        List<PlannerMember> members = sortedMembers(plannerId);
        if (members.isEmpty()) bad("공동경비 참여자가 없습니다.");
        SettlementGroup group = groupRepository.save(SettlementGroup.builder()
                .planner(actor.getPlanner()).manager(manager).groupName(name)
                .targetAmount(req.getTargetAmount()).description(req.getDescription()).build());
        List<Long> amounts = split(req.getTargetAmount(), members.size());
        for (int i = 0; i < members.size(); i++) {
            contributionRepository.save(SettlementContribution.builder().group(group)
                    .member(members.get(i)).requiredAmount(amounts.get(i)).build());
        }
        activityLogService.recordGroupFundActivity(plannerId, actor.getUser().getUserId(),
                PlannerActivityLog.ActionType.CREATED, group.getGroupId(), group.getGroupName());
        return toGroup(group);
    }

    @Transactional(readOnly = true)
    public SettlementDto.GroupResponse getGroup(Long plannerId, String email) {
        requireMember(plannerId, email);
        return toGroup(requireGroup(plannerId));
    }

    @Transactional
    public SettlementDto.GroupResponse updateGroup(Long plannerId, String email, SettlementDto.UpdateGroupRequest req) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementGroup group = requireGroup(plannerId);
        requireManager(group, email);
        if (req == null) bad("요청 내용이 없습니다.");
        positive(req.getTargetAmount(), "목표 금액");
        String name = nonBlank(req.getGroupName(), "공동경비 이름");
        PlannerMember manager = resolveMemberOrOwner(plannerId, req.getManagerMemberId());
        requirePrimaryAccount(manager);
        List<SettlementContribution> contributions = contributions(group.getGroupId());
        List<Long> amounts = split(req.getTargetAmount(), contributions.size());
        for (int i = 0; i < contributions.size(); i++) {
            SettlementContribution c = contributions.get(i);
            if (c.getPaidAmount() > amounts.get(i)) bad("기존 납부액보다 목표 분담금을 낮출 수 없습니다.");
        }
        group.update(name, req.getTargetAmount(), req.getDescription());
        group.changeManager(manager);
        for (int i = 0; i < contributions.size(); i++) contributions.get(i).updateRequiredAmount(amounts.get(i));
        activityLogService.recordGroupFundActivity(plannerId, actor.getUser().getUserId(),
                PlannerActivityLog.ActionType.UPDATED, group.getGroupId(), group.getGroupName());
        return toGroup(group);
    }

    @Transactional
    public SettlementDto.ContributionResponse confirmContribution(Long plannerId, Long contributionId,
                                                                  String email, SettlementDto.ConfirmContributionRequest req) {
        requireMember(plannerId, email);
        SettlementGroup group = requireGroup(plannerId);
        PlannerMember manager = requireManager(group, email);
        SettlementContribution contribution = contributionRepository.findById(contributionId)
                .orElseThrow(() -> notFound("납부 내역이 없습니다."));
        if (!contribution.getGroup().getGroupId().equals(group.getGroupId())) bad("다른 공동경비의 납부 내역입니다.");
        if (req == null || req.getPaidAmount() == null || req.getPaidAmount() < 0) bad("납부액은 0원 이상이어야 합니다.");
        if (req.getPaidAmount() > contribution.getRequiredAmount()) bad("납부액이 분담금을 초과합니다.");
        long previousPaid = contribution.getPaidAmount();
        contribution.confirmPayment(req.getPaidAmount(), manager);
        if (req.getPaidAmount() > previousPaid) {
            settlementNotificationSyncService.complete(plannerId,
                    SettlementPaymentRequest.Kind.CONTRIBUTION, contributionId,
                    manager.getUser(), group.getGroupName(), req.getPaidAmount() - previousPaid);
        }
        return toContribution(contribution);
    }

    @Transactional
    public SettlementDto.ContributionResponse cancelContribution(Long plannerId, Long contributionId, String email) {
        requireMember(plannerId, email);
        SettlementGroup group = requireGroup(plannerId);
        requireManager(group, email);
        SettlementContribution c = contributionRepository.findById(contributionId)
                .orElseThrow(() -> notFound("납부 내역이 없습니다."));
        if (!c.getGroup().getGroupId().equals(group.getGroupId())) bad("다른 공동경비의 납부 내역입니다.");
        c.cancelConfirmation();
        settlementNotificationSyncService.cancelPending(plannerId,
                SettlementPaymentRequest.Kind.CONTRIBUTION, contributionId);
        return toContribution(c);
    }

    // ===== 지출 및 선결제 =====
    @Transactional
    public SettlementDto.ExpenseResponse createExpense(Long plannerId, String email, SettlementDto.CreateExpenseRequest req) {
        PlannerMember actor = requireMember(plannerId, email);
        if (req == null) bad("요청 내용이 없습니다.");
        positive(req.getAmount(), "지출 금액");
        String title = nonBlank(req.getTitle(), "지출명");
        SettlementExpenseType type = parseType(req.getExpenseType());
        PlannerMember payer = type == SettlementExpenseType.PERSONAL_ADVANCE
                ? resolveMemberOrOwner(plannerId, req.getPayerMemberId()) : null;
        List<PlannerMember> participants = type == SettlementExpenseType.PERSONAL_ADVANCE
                ? resolveParticipants(plannerId, req.getParticipantMemberIds()) : Collections.emptyList();
        if (type == SettlementExpenseType.PERSONAL_ADVANCE) {
            if (participants.stream().noneMatch(m -> m.getMemberId().equals(payer.getMemberId())))
                bad("선결제자는 정산 참여자에 포함되어야 합니다.");
            requirePrimaryAccount(payer);
        } else {
            SettlementGroup group = requireGroup(plannerId);
            requireManager(group, email);
            if (req.getPayerMemberId() != null || (req.getParticipantMemberIds() != null && !req.getParticipantMemberIds().isEmpty()))
                bad("공동경비 지출에는 선결제자나 정산 참여자를 지정하지 않습니다.");
            long balance = groupBalance(group);
            if (req.getAmount() > balance) bad("공동경비 잔액이 부족합니다.");
        }
        SettlementExpense expense = expenseRepository.save(SettlementExpense.builder()
                .planner(actor.getPlanner()).title(title).amount(req.getAmount())
                .expenseDate(req.getExpenseDate()).category(req.getCategory()).memo(req.getMemo())
                .expenseType(type).payer(payer).build());
        createSharesAndTransfers(expense, payer, participants);
        if (type == SettlementExpenseType.PERSONAL_ADVANCE) {
            activityLogService.recordPersonalAdvanceActivity(plannerId, actor.getUser().getUserId(),
                    PlannerActivityLog.ActionType.CREATED, expense.getExpenseId(), expense.getTitle());
        }
        return toExpense(expense);
    }

    @Transactional
    public SettlementDto.ExpenseResponse updateExpense(Long plannerId, Long expenseId, String email,
                                                       SettlementDto.UpdateExpenseRequest req) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementExpense expense = requireExpense(plannerId, expenseId);
        if (req == null) bad("요청 내용이 없습니다.");
        positive(req.getAmount(), "지출 금액");
        String title = nonBlank(req.getTitle(), "지출명");
        SettlementExpenseType type = parseType(req.getExpenseType());
        // 확정 송금이 있다면 변경 금지 (이력 보호)
        if (transfers(expenseId).stream().anyMatch(t -> t.getStatus() == SettlementTransferStatus.COMPLETED))
            bad("완료된 송금이 있어 지출을 수정할 수 없습니다. 먼저 완료 상태를 취소하세요.");
        if (expense.getExpenseType() == SettlementExpenseType.GROUP_FUND || type == SettlementExpenseType.GROUP_FUND) {
            SettlementGroup group = requireGroup(plannerId);
            requireManager(group, email);
            long available = groupBalance(group);
            if (expense.getExpenseType() == SettlementExpenseType.GROUP_FUND) available = Math.addExact(available, expense.getAmount());
            if (type == SettlementExpenseType.GROUP_FUND && req.getAmount() > available)
                bad("공동경비 잔액이 부족합니다.");
        }
        PlannerMember payer = type == SettlementExpenseType.PERSONAL_ADVANCE
                ? resolveMemberOrOwner(plannerId, req.getPayerMemberId()) : null;
        List<PlannerMember> participants = type == SettlementExpenseType.PERSONAL_ADVANCE
                ? resolveParticipants(plannerId, req.getParticipantMemberIds()) : Collections.emptyList();
        if (type == SettlementExpenseType.PERSONAL_ADVANCE) {
            if (participants.stream().noneMatch(m -> m.getMemberId().equals(payer.getMemberId())))
                bad("선결제자는 정산 참여자에 포함되어야 합니다.");
            requirePrimaryAccount(payer);
        } else if (req.getPayerMemberId() != null || (req.getParticipantMemberIds() != null && !req.getParticipantMemberIds().isEmpty())) {
            bad("공동경비 지출에는 선결제자나 정산 참여자를 지정하지 않습니다.");
        }
        transferRepository.deleteByExpense_ExpenseId(expenseId);
        shareRepository.deleteByExpense_ExpenseId(expenseId);
        transferRepository.flush();
        shareRepository.flush();
        expense.update(title, req.getAmount(), req.getExpenseDate(), req.getCategory(), req.getMemo(), type, payer);
        createSharesAndTransfers(expense, payer, participants);
        if (type == SettlementExpenseType.PERSONAL_ADVANCE) {
            activityLogService.recordPersonalAdvanceActivity(plannerId, actor.getUser().getUserId(),
                    PlannerActivityLog.ActionType.UPDATED, expense.getExpenseId(), expense.getTitle());
        }
        return toExpense(expense);
    }

    @Transactional
    public void deleteExpense(Long plannerId, Long expenseId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementExpense expense = requireExpense(plannerId, expenseId);
        if (expense.getExpenseType() == SettlementExpenseType.GROUP_FUND) requireManager(requireGroup(plannerId), email);
        if (transfers(expenseId).stream().anyMatch(t -> t.getStatus() == SettlementTransferStatus.COMPLETED))
            bad("완료된 송금이 있어 삭제할 수 없습니다. 먼저 완료 상태를 취소하세요.");
        transferRepository.deleteByExpense_ExpenseId(expenseId);
        shareRepository.deleteByExpense_ExpenseId(expenseId);
        transferRepository.flush();
        shareRepository.flush();
        if (expense.getExpenseType() == SettlementExpenseType.PERSONAL_ADVANCE) {
            activityLogService.recordPersonalAdvanceActivity(plannerId, actor.getUser().getUserId(),
                    PlannerActivityLog.ActionType.DELETED, expense.getExpenseId(), expense.getTitle());
        }
        expenseRepository.delete(expense);
    }

    @Transactional(readOnly = true)
    public List<SettlementDto.ExpenseResponse> getExpenses(Long plannerId, String email) {
        requireMember(plannerId, email);
        return expenseRepository.findByPlanner_PlannerIdOrderByCreatedAtDesc(plannerId)
                .stream().map(this::toExpense).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SettlementDto.ExpenseResponse getExpense(Long plannerId, Long expenseId, String email) {
        requireMember(plannerId, email);
        return toExpense(requireExpense(plannerId, expenseId));
    }

    // ===== 송금 확인 =====
    @Transactional
    public SettlementDto.TransferResponse confirmTransfer(Long plannerId, Long transferId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementTransfer t = requireTransfer(plannerId, transferId);
        // 수취인만 입금 확인 가능
        if (!t.getReceiver().getMemberId().equals(actor.getMemberId())) forbidden("수취인만 입금 확인할 수 있습니다.");
        if (t.getStatus() == SettlementTransferStatus.COMPLETED) bad("이미 완료된 송금입니다.");
        t.confirm(actor);
        settlementNotificationSyncService.complete(plannerId,
                SettlementPaymentRequest.Kind.TRANSFER, transferId,
                actor.getUser(), t.getExpense().getTitle(), t.getAmount());
        return toTransfer(t);
    }

    @Transactional
    public SettlementDto.TransferResponse cancelTransfer(Long plannerId, Long transferId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementTransfer t = requireTransfer(plannerId, transferId);
        if (!t.getReceiver().getMemberId().equals(actor.getMemberId())) forbidden("수취인만 확인을 취소할 수 있습니다.");
        t.cancelConfirmation();
        settlementNotificationSyncService.cancelPending(plannerId,
                SettlementPaymentRequest.Kind.TRANSFER, transferId);
        return toTransfer(t);
    }

    @Transactional(readOnly = true)
    public SettlementDto.ReceiverAccountResponse getTransferReceiverAccount(Long plannerId, Long transferId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementTransfer t = requireTransfer(plannerId, transferId);
        if (!t.getSender().getMemberId().equals(actor.getMemberId())) forbidden("본인이 송금할 내역만 조회할 수 있습니다.");
        return toReceiverAccount(t.getReceiver());
    }

    @Transactional(readOnly = true)
    public SettlementDto.ReceiverAccountResponse getGroupReceiverAccount(Long plannerId, String email) {
        requireMember(plannerId, email);
        return toReceiverAccount(requireGroup(plannerId).getManager());
    }

    @Transactional(readOnly = true)
    public SettlementDto.DashboardResponse getDashboard(Long plannerId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementDto.GroupResponse group = groupRepository.findByPlanner_PlannerId(plannerId)
                .map(this::toGroup).orElse(null);
        List<SettlementDto.ExpenseResponse> expenses = getExpenses(plannerId, email);
        List<SettlementTransfer> all = expenses.stream()
                .flatMap(e -> transfers(e.getExpenseId()).stream()).collect(Collectors.toList());
        List<SettlementDto.TransferResponse> outgoing = all.stream()
                .filter(t -> t.getSender().getMemberId().equals(actor.getMemberId()))
                .map(this::toTransfer).collect(Collectors.toList());
        List<SettlementDto.TransferResponse> incoming = all.stream()
                .filter(t -> t.getReceiver().getMemberId().equals(actor.getMemberId()))
                .map(this::toTransfer).collect(Collectors.toList());
        return SettlementDto.DashboardResponse.builder().plannerId(plannerId).group(group).expenses(expenses)
                .myOutgoingTransfers(outgoing).myIncomingTransfers(incoming)
                .myPendingOutgoingAmount(outgoing.stream().filter(t -> "PENDING".equals(t.getStatus()))
                        .mapToLong(SettlementDto.TransferResponse::getAmount).sum())
                .myPendingIncomingAmount(incoming.stream().filter(t -> "PENDING".equals(t.getStatus()))
                        .mapToLong(SettlementDto.TransferResponse::getAmount).sum()).build();
    }

    // ===== 토스 송금 딥링크 =====
    @Transactional(readOnly = true)
    public String getGroupTossLink(Long plannerId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementGroup group = requireGroup(plannerId);
        SettlementContribution contribution = contributionRepository
                .findByGroup_GroupIdAndMember_MemberId(group.getGroupId(), actor.getMemberId())
                .orElseThrow(() -> notFound("공동경비 분담금 내역을 찾을 수 없습니다."));
        if (group.getManager().getMemberId().equals(actor.getMemberId()))
            bad("공동경비 관리자는 본인에게 송금할 수 없습니다.");
        long remaining = contribution.getRequiredAmount() - contribution.getPaidAmount();
        if (remaining <= 0) bad("이미 납부가 완료된 공동경비입니다.");
        UserAccount account = requirePrimaryAccount(group.getManager());
        return tossDeepLinkService.createTransferLink(account.getBankName(),
                accountEncryptionService.decrypt(account.getAccountNumber()), remaining);
    }

    @Transactional(readOnly = true)
    public String getTransferTossLink(Long plannerId, Long transferId, String email) {
        PlannerMember actor = requireMember(plannerId, email);
        SettlementTransfer transfer = requireTransfer(plannerId, transferId);
        if (!transfer.getSender().getMemberId().equals(actor.getMemberId()))
            forbidden("본인의 송금 내역만 이용할 수 있습니다.");
        if (transfer.getStatus() == SettlementTransferStatus.COMPLETED)
            bad("이미 정산이 완료된 송금입니다.");
        if (transfer.getAmount() <= 0) bad("송금할 금액이 없습니다.");
        UserAccount account = requirePrimaryAccount(transfer.getReceiver());
        return tossDeepLinkService.createTransferLink(account.getBankName(),
                accountEncryptionService.decrypt(account.getAccountNumber()), transfer.getAmount());
    }

    // ===== 내부 처리 =====
    private PlannerMember requireMember(Long plannerId, String email) {
        return memberRepository.findByPlanner_PlannerIdAndUser_Email(plannerId, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "해당 플래너의 멤버가 아닙니다."));
    }

    private PlannerMember requireManager(SettlementGroup group, String email) {
        PlannerMember actor = requireMember(group.getPlanner().getPlannerId(), email);
        if (!actor.getMemberId().equals(group.getManager().getMemberId())) forbidden("공동경비 관리자만 처리할 수 있습니다.");
        return actor;
    }

    private PlannerMember resolveMemberOrOwner(Long plannerId, Long memberId) {
        if (memberId != null) return memberRepository.findByPlanner_PlannerIdAndMemberId(plannerId, memberId)
                .orElseThrow(() -> notFound("해당 플래너의 멤버를 찾을 수 없습니다."));
        return memberRepository.findByPlanner_PlannerIdAndRole(plannerId, PlannerMemberRole.OWNER)
                .stream().findFirst().orElseThrow(() -> notFound("플래너 OWNER를 찾을 수 없습니다."));
    }

    private List<PlannerMember> sortedMembers(Long plannerId) {
        List<PlannerMember> members = new ArrayList<>(memberRepository.findByPlanner_PlannerId(plannerId));
        members.sort(Comparator.comparing(PlannerMember::getMemberId));
        return members;
    }

    private List<PlannerMember> resolveParticipants(Long plannerId, List<Long> ids) {
        if (ids == null || ids.isEmpty()) bad("정산 참여자를 선택해 주세요.");
        if (ids.stream().anyMatch(Objects::isNull)) bad("정산 참여자 ID가 올바르지 않습니다.");
        if (new HashSet<>(ids).size() != ids.size()) bad("정산 참여자가 중복되었습니다.");
        List<PlannerMember> members = new ArrayList<>();
        for (Long id : ids) members.add(memberRepository.findByPlanner_PlannerIdAndMemberId(plannerId, id)
                .orElseThrow(() -> notFound("정산 참여자를 찾을 수 없습니다: " + id)));
        members.sort(Comparator.comparing(PlannerMember::getMemberId));
        return members;
    }

    private List<Long> split(long amount, int size) {
        if (size <= 0) throw new IllegalArgumentException("분담할 인원이 없습니다.");
        long base = amount / size;
        long remainder = amount % size;
        List<Long> result = new ArrayList<>();
        for (int i = 0; i < size; i++) result.add(base + (i < remainder ? 1 : 0));
        return result;
    }

    private void createSharesAndTransfers(SettlementExpense expense, PlannerMember payer, List<PlannerMember> participants) {
        if (expense.getExpenseType() != SettlementExpenseType.PERSONAL_ADVANCE) return;
        List<Long> amounts = split(expense.getAmount(), participants.size());
        for (int i = 0; i < participants.size(); i++) {
            PlannerMember member = participants.get(i);
            long amount = amounts.get(i);
            shareRepository.save(SettlementExpenseShare.builder()
                    .expense(expense).member(member).shareAmount(amount).build());
            if (!member.getMemberId().equals(payer.getMemberId()) && amount > 0) {
                transferRepository.save(SettlementTransfer.builder().expense(expense)
                        .sender(member).receiver(payer).amount(amount).build());
            }
        }
    }

    private SettlementGroup requireGroup(Long plannerId) {
        return groupRepository.findByPlanner_PlannerId(plannerId)
                .orElseThrow(() -> notFound("공동경비가 생성되지 않았습니다."));
    }

    private SettlementExpense requireExpense(Long plannerId, Long expenseId) {
        return expenseRepository.findByExpenseIdAndPlanner_PlannerId(expenseId, plannerId)
                .orElseThrow(() -> notFound("지출 내역을 찾을 수 없습니다."));
    }

    private SettlementTransfer requireTransfer(Long plannerId, Long transferId) {
        SettlementTransfer t = transferRepository.findById(transferId)
                .orElseThrow(() -> notFound("송금 내역을 찾을 수 없습니다."));
        if (!t.getExpense().getPlanner().getPlannerId().equals(plannerId))
            throw notFound("송금 내역을 찾을 수 없습니다.");
        return t;
    }

    private List<SettlementContribution> contributions(Long groupId) {
        return contributionRepository.findByGroup_GroupIdOrderByMember_MemberIdAsc(groupId);
    }

    private List<SettlementTransfer> transfers(Long expenseId) {
        return transferRepository.findByExpense_ExpenseIdOrderBySender_MemberIdAsc(expenseId);
    }

    private long groupSpent(Long plannerId) {
        return expenseRepository.findByPlanner_PlannerIdAndExpenseTypeOrderByCreatedAtDesc(
                        plannerId, SettlementExpenseType.GROUP_FUND).stream()
                .mapToLong(SettlementExpense::getAmount).sum();
    }

    private long groupBalance(SettlementGroup group) {
        long collected = contributions(group.getGroupId()).stream()
                .mapToLong(SettlementContribution::getPaidAmount).sum();
        return collected - groupSpent(group.getPlanner().getPlannerId());
    }

    private UserAccount requirePrimaryAccount(PlannerMember receiver) {
        return accountRepository.findByUser_UserIdAndPrimaryAccountTrue(receiver.getUser().getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "수취인에게 등록된 대표 계좌가 없습니다."));
    }

    private SettlementDto.ReceiverAccountResponse toReceiverAccount(PlannerMember receiver) {
        UserAccount account = requirePrimaryAccount(receiver);
        String plain = accountEncryptionService.decrypt(account.getAccountNumber());
        String masked = plain == null ? "" : plain.length() <= 4
                                             ? "*".repeat(plain.length())
                                             : "*".repeat(plain.length() - 4) + plain.substring(plain.length() - 4);
        return SettlementDto.ReceiverAccountResponse.builder()
                .receiverMemberId(receiver.getMemberId()).receiverUserId(receiver.getUser().getUserId())
                .accountId(account.getAccountId()).bankName(account.getBankName())
                .accountNumber(masked).accountHolder(account.getAccountHolder()).build();
    }

    private SettlementDto.ContributionResponse toContribution(SettlementContribution c) {
        return SettlementDto.ContributionResponse.builder().contributionId(c.getContributionId())
                .memberId(c.getMember().getMemberId()).userId(c.getMember().getUser().getUserId())
                .requiredAmount(c.getRequiredAmount()).paidAmount(c.getPaidAmount())
                .status(c.getStatus().name()).confirmedAt(c.getConfirmedAt())
                .confirmedByMemberId(c.getConfirmedBy() == null ? null : c.getConfirmedBy().getMemberId()).build();
    }

    private SettlementDto.GroupResponse toGroup(SettlementGroup g) {
        List<SettlementContribution> cs = contributions(g.getGroupId());
        long collected = cs.stream().mapToLong(SettlementContribution::getPaidAmount).sum();
        long spent = groupSpent(g.getPlanner().getPlannerId());
        return SettlementDto.GroupResponse.builder().groupId(g.getGroupId())
                .plannerId(g.getPlanner().getPlannerId()).groupName(g.getGroupName()).description(g.getDescription())
                .managerMemberId(g.getManager().getMemberId()).managerUserId(g.getManager().getUser().getUserId())
                .targetAmount(g.getTargetAmount()).collectedAmount(collected)
                .remainingCollectionAmount(Math.max(0L, g.getTargetAmount() - collected))
                .spentAmount(spent).balanceAmount(collected - spent).memberCount(cs.size())
                .completedCount((int) cs.stream().filter(c -> c.getStatus() == ContributionStatus.COMPLETED).count())
                .contributions(cs.stream().map(this::toContribution).collect(Collectors.toList()))
                .createdAt(g.getCreatedAt()).updatedAt(g.getUpdatedAt()).build();
    }

    private SettlementDto.TransferResponse toTransfer(SettlementTransfer t) {
        return SettlementDto.TransferResponse.builder().transferId(t.getTransferId())
                .expenseId(t.getExpense().getExpenseId())
                .senderMemberId(t.getSender().getMemberId()).senderUserId(t.getSender().getUser().getUserId())
                .receiverMemberId(t.getReceiver().getMemberId()).receiverUserId(t.getReceiver().getUser().getUserId())
                .amount(t.getAmount()).status(t.getStatus().name()).confirmedAt(t.getConfirmedAt())
                .confirmedByMemberId(t.getConfirmedBy() == null ? null : t.getConfirmedBy().getMemberId())
                .createdAt(t.getCreatedAt()).build();
    }

    private SettlementDto.ExpenseResponse toExpense(SettlementExpense e) {
        List<SettlementDto.ExpenseShareResponse> shares = shareRepository
                .findByExpense_ExpenseIdOrderByMember_MemberIdAsc(e.getExpenseId()).stream()
                .map(s -> SettlementDto.ExpenseShareResponse.builder().shareId(s.getShareId())
                        .memberId(s.getMember().getMemberId()).userId(s.getMember().getUser().getUserId())
                        .shareAmount(s.getShareAmount()).payer(e.getPayer() != null &&
                                e.getPayer().getMemberId().equals(s.getMember().getMemberId())).build())
                .collect(Collectors.toList());
        return SettlementDto.ExpenseResponse.builder().expenseId(e.getExpenseId())
                .plannerId(e.getPlanner().getPlannerId()).title(e.getTitle()).amount(e.getAmount())
                .expenseDate(e.getExpenseDate()).category(e.getCategory()).memo(e.getMemo())
                .expenseType(e.getExpenseType().name())
                .payerMemberId(e.getPayer() == null ? null : e.getPayer().getMemberId())
                .payerUserId(e.getPayer() == null ? null : e.getPayer().getUser().getUserId())
                .shares(shares).transfers(transfers(e.getExpenseId()).stream()
                        .map(this::toTransfer).collect(Collectors.toList()))
                .createdAt(e.getCreatedAt()).updatedAt(e.getUpdatedAt()).build();
    }

    private SettlementExpenseType parseType(String value) {
        try { return SettlementExpenseType.valueOf(value); }
        catch (RuntimeException ex) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "expenseType은 GROUP_FUND 또는 PERSONAL_ADVANCE여야 합니다."); }
    }

    private String nonBlank(String value, String field) {
        if (value == null || value.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + "을(를) 입력해 주세요.");
        return value.trim();
    }

    private void positive(Long value, String field) {
        if (value == null || value <= 0) bad(field + "은(는) 0원보다 커야 합니다.");
    }

    private void bad(String message) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
    private void forbidden(String message) { throw new ResponseStatusException(HttpStatus.FORBIDDEN, message); }
    private ResponseStatusException notFound(String message) { return new ResponseStatusException(HttpStatus.NOT_FOUND, message); }
}
