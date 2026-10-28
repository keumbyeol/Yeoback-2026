import { apiClient } from '@/api/client';

// ============================================================
// 계좌 관련 타입
// ============================================================

// 계좌 조회 응답
export interface UserAccount {
  accountId: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  primaryAccount: boolean;
  createdAt: string;
  updatedAt: string;
}

// 계좌 등록 및 수정 요청
export interface AccountInput {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

// ============================================================
// API 경로
// ============================================================

const BASE_URL = '/api/auth/me/accounts';

// ============================================================
// 1. 내 계좌 목록 조회
// ============================================================

export async function getUserAccounts(): Promise<UserAccount[]> {
  const { data } = await apiClient.get<UserAccount[]>(
    BASE_URL,
  );

  return data;
}

// ============================================================
// 2. 대표 계좌 조회
// ============================================================

export async function getPrimaryUserAccount(): Promise<UserAccount> {
  const { data } = await apiClient.get<UserAccount>(
    `${BASE_URL}/primary`,
  );

  return data;
}

// ============================================================
// 3. 특정 계좌 조회
// ============================================================

export async function getUserAccount(
  accountId: number,
): Promise<UserAccount> {
  const { data } = await apiClient.get<UserAccount>(
    `${BASE_URL}/${accountId}`,
  );

  return data;
}

// ============================================================
// 4. 계좌 등록
// ============================================================

export async function createUserAccount(
  request: AccountInput,
): Promise<UserAccount> {
  const { data } = await apiClient.post<UserAccount>(
    BASE_URL,
    request,
  );

  return data;
}

// ============================================================
// 5. 계좌 수정
// ============================================================

export async function updateUserAccount(
  accountId: number,
  request: AccountInput,
): Promise<UserAccount> {
  const { data } = await apiClient.put<UserAccount>(
    `${BASE_URL}/${accountId}`,
    request,
  );

  return data;
}

// ============================================================
// 6. 대표 계좌 변경
// ============================================================

export async function setPrimaryUserAccount(
  accountId: number,
): Promise<UserAccount> {
  const { data } = await apiClient.patch<UserAccount>(
    `${BASE_URL}/${accountId}/primary`,
  );

  return data;
}

// ============================================================
// 7. 계좌 삭제
// ============================================================

export async function deleteUserAccount(
  accountId: number,
): Promise<void> {
  await apiClient.delete(
    `${BASE_URL}/${accountId}`,
  );
}