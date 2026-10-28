import { apiClient } from '@/api/client';

// =============================================================================
// 공통 타입
// =============================================================================

export type ContributionStatus =
  | 'PENDING'
  | 'PARTIAL'
  | 'COMPLETED';

export type SettlementExpenseType =
  | 'GROUP_FUND'
  | 'PERSONAL_ADVANCE';

export type SettlementTransferStatus =
  | 'PENDING'
  | 'COMPLETED';

// =============================================================================
// 공동경비 요청 타입
// =============================================================================

export interface CreateGroupRequest {
  groupName: string;
  targetAmount: number;
  managerMemberId?: number | null;
  description?: string | null;
}

export interface UpdateGroupRequest {
  groupName?: string;
  targetAmount?: number;
  managerMemberId?: number | null;
  description?: string | null;
}

export interface ConfirmContributionRequest {
  paidAmount: number;
}

// =============================================================================
// 공동경비 응답 타입
// =============================================================================

export interface ContributionResponse {
  contributionId: number;
  memberId: number;
  userId: number;
  requiredAmount: number;
  paidAmount: number;
  status: ContributionStatus;
  confirmedAt: string | null;
  confirmedByMemberId: number | null;
}

export interface GroupResponse {
  groupId: number;
  plannerId: number;
  groupName: string;
  description: string | null;

  managerMemberId: number;
  managerUserId: number;

  targetAmount: number;
  collectedAmount: number;
  remainingCollectionAmount: number;
  spentAmount: number;
  balanceAmount: number;

  memberCount: number;
  completedCount: number;

  contributions: ContributionResponse[];

  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// 정산 지출 요청 타입
// =============================================================================

export interface CreateExpenseRequest {
  title: string;
  amount: number;
  expenseDate: string;
  category?: string | null;
  memo?: string | null;

  expenseType: SettlementExpenseType;

  payerMemberId?: number | null;
  participantMemberIds?: number[];
}

export interface UpdateExpenseRequest {
  title?: string;
  amount?: number;
  expenseDate?: string;
  category?: string | null;
  memo?: string | null;

  expenseType?: SettlementExpenseType;

  payerMemberId?: number | null;
  participantMemberIds?: number[];
}

// =============================================================================
// 정산 지출 응답 타입
// =============================================================================

export interface ExpenseShareResponse {
  shareId: number;
  memberId: number;
  userId: number;
  shareAmount: number;
  payer: boolean;
}

export interface TransferResponse {
  transferId: number;
  expenseId: number;

  senderMemberId: number;
  senderUserId: number;

  receiverMemberId: number;
  receiverUserId: number;

  amount: number;
  status: SettlementTransferStatus;

  confirmedAt: string | null;
  confirmedByMemberId: number | null;

  createdAt: string;
}

export interface ExpenseResponse {
  expenseId: number;
  plannerId: number;

  title: string;
  amount: number;
  expenseDate: string;

  category: string | null;
  memo: string | null;

  expenseType: SettlementExpenseType;

  payerMemberId: number | null;
  payerUserId: number | null;

  shares: ExpenseShareResponse[];
  transfers: TransferResponse[];

  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// 수취 계좌 응답 타입
// =============================================================================

export interface ReceiverAccountResponse {
  receiverMemberId: number;
  receiverUserId: number;

  accountId: number;
  bankName: string;

  // 마스킹된 계좌번호
  accountNumber: string;

  accountHolder: string;
}

// =============================================================================
// 정산 대시보드 응답 타입
// =============================================================================

export interface SettlementDashboardResponse {
  plannerId: number;

  group: GroupResponse | null;

  expenses: ExpenseResponse[];

  myOutgoingTransfers: TransferResponse[];
  myIncomingTransfers: TransferResponse[];

  myPendingOutgoingAmount: number;
  myPendingIncomingAmount: number;
}

// BudgetScreen.tsx 호환 타입
export type DashboardResponse = SettlementDashboardResponse;

// =============================================================================
// API 기본 경로
// =============================================================================

const settlementPath = (plannerId: number) =>
  `/api/planners/${plannerId}/settlement`;

// =============================================================================
// 1. 공동경비 생성
// =============================================================================

export async function createSettlementGroup(
  plannerId: number,
  payload: CreateGroupRequest,
): Promise<GroupResponse> {
  const { data } = await apiClient.post<GroupResponse>(
    `${settlementPath(plannerId)}/group`,
    payload,
  );

  return data;
}

// =============================================================================
// 2. 공동경비 조회
// =============================================================================

export async function getSettlementGroup(
  plannerId: number,
): Promise<GroupResponse> {
  const { data } = await apiClient.get<GroupResponse>(
    `${settlementPath(plannerId)}/group`,
  );

  return data;
}

// =============================================================================
// 3. 공동경비 수정
// =============================================================================

export async function updateSettlementGroup(
  plannerId: number,
  payload: UpdateGroupRequest,
): Promise<GroupResponse> {
  const { data } = await apiClient.put<GroupResponse>(
    `${settlementPath(plannerId)}/group`,
    payload,
  );

  return data;
}

// =============================================================================
// 4. 공동경비 입금 확인
// =============================================================================

export async function confirmSettlementContribution(
  plannerId: number,
  contributionId: number,
  payload: ConfirmContributionRequest,
): Promise<ContributionResponse> {
  const { data } = await apiClient.patch<ContributionResponse>(
    `${settlementPath(plannerId)}/contributions/${contributionId}/confirm`,
    payload,
  );

  return data;
}

// =============================================================================
// 5. 공동경비 입금 확인 취소
// =============================================================================

export async function cancelSettlementContribution(
  plannerId: number,
  contributionId: number,
): Promise<ContributionResponse> {
  const { data } = await apiClient.patch<ContributionResponse>(
    `${settlementPath(plannerId)}/contributions/${contributionId}/cancel`,
  );

  return data;
}

// =============================================================================
// 6. 정산 지출 등록
// =============================================================================

export async function createSettlementExpense(
  plannerId: number,
  payload: CreateExpenseRequest,
): Promise<ExpenseResponse> {
  const { data } = await apiClient.post<ExpenseResponse>(
    `${settlementPath(plannerId)}/expenses`,
    payload,
  );

  return data;
}

// =============================================================================
// 7. 정산 지출 목록 조회
// =============================================================================

export async function getSettlementExpenses(
  plannerId: number,
): Promise<ExpenseResponse[]> {
  const { data } = await apiClient.get<ExpenseResponse[]>(
    `${settlementPath(plannerId)}/expenses`,
  );

  return data;
}

// =============================================================================
// 8. 정산 지출 상세 조회
// =============================================================================

export async function getSettlementExpense(
  plannerId: number,
  expenseId: number,
): Promise<ExpenseResponse> {
  const { data } = await apiClient.get<ExpenseResponse>(
    `${settlementPath(plannerId)}/expenses/${expenseId}`,
  );

  return data;
}

// =============================================================================
// 9. 정산 지출 수정
// =============================================================================

export async function updateSettlementExpense(
  plannerId: number,
  expenseId: number,
  payload: UpdateExpenseRequest,
): Promise<ExpenseResponse> {
  const { data } = await apiClient.put<ExpenseResponse>(
    `${settlementPath(plannerId)}/expenses/${expenseId}`,
    payload,
  );

  return data;
}

// =============================================================================
// 10. 정산 지출 삭제
// =============================================================================

export async function deleteSettlementExpense(
  plannerId: number,
  expenseId: number,
): Promise<void> {
  await apiClient.delete(
    `${settlementPath(plannerId)}/expenses/${expenseId}`,
  );
}

// =============================================================================
// 11. 선결제 송금 수취 계좌 조회
// =============================================================================

export async function getSettlementTransferReceiverAccount(
  plannerId: number,
  transferId: number,
): Promise<ReceiverAccountResponse> {
  const { data } = await apiClient.get<ReceiverAccountResponse>(
    `${settlementPath(plannerId)}/transfers/${transferId}/receiver-account`,
  );

  return data;
}

// =============================================================================
// 12. 공동경비 관리자 수취 계좌 조회
// =============================================================================

export async function getSettlementGroupReceiverAccount(
  plannerId: number,
): Promise<ReceiverAccountResponse> {
  const { data } = await apiClient.get<ReceiverAccountResponse>(
    `${settlementPath(plannerId)}/group/receiver-account`,
  );

  return data;
}

// =============================================================================
// 13. 선결제 송금 완료 확인
// =============================================================================

export async function confirmSettlementTransfer(
  plannerId: number,
  transferId: number,
): Promise<TransferResponse> {
  const { data } = await apiClient.patch<TransferResponse>(
    `${settlementPath(plannerId)}/transfers/${transferId}/confirm`,
  );

  return data;
}

// =============================================================================
// 14. 선결제 송금 완료 확인 취소
// =============================================================================

export async function cancelSettlementTransfer(
  plannerId: number,
  transferId: number,
): Promise<TransferResponse> {
  const { data } = await apiClient.patch<TransferResponse>(
    `${settlementPath(plannerId)}/transfers/${transferId}/cancel`,
  );

  return data;
}

// =============================================================================
// 15. 정산 대시보드 조회
// =============================================================================

export async function getSettlementDashboard(
  plannerId: number,
): Promise<SettlementDashboardResponse> {
  const { data } = await apiClient.get<SettlementDashboardResponse>(
    `${settlementPath(plannerId)}/dashboard`,
  );

  return data;
}

// =============================================================================
// 16. 공동경비 토스 송금 딥링크 조회
// =============================================================================

export interface SettlementTossLinkResponse {
  deepLinkUrl: string;
}

export async function getGroupTossLink(
  plannerId: number,
): Promise<SettlementTossLinkResponse> {
  const { data } = await apiClient.get<SettlementTossLinkResponse>(
    `${settlementPath(plannerId)}/group/toss-link`,
  );

  return data;
}

// =============================================================================
// 17. 선결제 정산 토스 송금 딥링크 조회
// =============================================================================

export async function getTransferTossLink(
  plannerId: number,
  transferId: number,
): Promise<SettlementTossLinkResponse> {
  const { data } = await apiClient.get<SettlementTossLinkResponse>(
    `${settlementPath(plannerId)}/transfers/${transferId}/toss-link`,
  );

  return data;
}

// =============================================================================
// BudgetScreen.tsx 호환 export
//
// 기존 함수 이름을 유지하면서 BudgetScreen에서 사용하는
// 짧은 이름도 함께 제공
// =============================================================================

export {
  createSettlementGroup as createGroup,
  getSettlementGroup as getGroup,
  updateSettlementGroup as updateGroup,

  confirmSettlementContribution as confirmContribution,
  cancelSettlementContribution as cancelContribution,

  createSettlementExpense as createExpense,
  getSettlementExpenses as getExpenses,
  getSettlementExpense as getExpense,
  updateSettlementExpense as updateExpense,
  deleteSettlementExpense as deleteExpense,

  getSettlementTransferReceiverAccount as getTransferReceiverAccount,
  getSettlementGroupReceiverAccount as getGroupReceiverAccount,

  confirmSettlementTransfer as confirmTransfer,
  cancelSettlementTransfer as cancelTransfer,

  getSettlementDashboard as getDashboard,
};

// =============================================================================
// 18. 선결제 정산 토스 송금용 수취 계좌 조회
// =============================================================================

export interface TransferRecipientAccountResponse {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  amount: number;
}

/**
 * 선결제 정산 건의 수취인 대표 계좌 조회
 *
 * GET /api/planners/{plannerId}/transfers/{transferId}/recipient-account
 *
 * - 현재 로그인한 사용자가 송금자인지 백엔드에서 검증
 * - 수취인의 대표 계좌번호와 정산 금액 반환
 * - 기존 일반 계좌 조회 API와 별도로 사용
 */
export async function getTransferRecipientAccount(
  plannerId: number,
  transferId: number,
): Promise<TransferRecipientAccountResponse> {
  const { data } =
    await apiClient.get<TransferRecipientAccountResponse>(
      `/api/planners/${plannerId}/transfers/${transferId}/recipient-account`,
    );

  return data;
}

// =============================================================================
// 19. 정산 송금 요청 알림 등록
//
// 토스 앱 실행과 실제 송금 완료는 별개입니다.
// 백엔드가 반환하는 requestId는 알림 ID가 아닌 송금 요청 ID입니다.
// =============================================================================

export interface SettlementPaymentRequestResponse {
  requestId: number;
}

// =============================================================================
// 선결제 송금 요청 알림
//
// POST /api/planners/{plannerId}/settlement/transfers/{transferId}/send-request
// =============================================================================

export async function sendSettlementTransferRequest(
  plannerId: number,
  transferId: number,
): Promise<SettlementPaymentRequestResponse> {
  const { data } =
    await apiClient.post<SettlementPaymentRequestResponse>(
      `${settlementPath(plannerId)}/transfers/${transferId}/send-request`,
    );

  return data;
}

// =============================================================================
// 공동경비 송금 요청 알림
//
// POST /api/planners/{plannerId}/settlement/contributions/{contributionId}/send-request
// =============================================================================

export async function sendSettlementContributionRequest(
  plannerId: number,
  contributionId: number,
): Promise<SettlementPaymentRequestResponse> {
  const { data } =
    await apiClient.post<SettlementPaymentRequestResponse>(
      `${settlementPath(plannerId)}/contributions/${contributionId}/send-request`,
    );

  return data;
}