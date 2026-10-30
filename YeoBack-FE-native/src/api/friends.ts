import { apiClient } from '@/api/client';

// =========================================================
// Types
// =========================================================

export type FriendStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED';

// ---------------------------------------------------------
// 친구 정보
// ---------------------------------------------------------

export type Friend = {
  // 친구 관계 ID
  // 친구 요청 수락, 거절, 삭제에 사용
  friendId: number;

  // 상대방 사용자 ID
  // 1:1 채팅방 생성에 사용
  userId: number;

  // 상대방 사용자 정보
  email: string;
  nickname: string;
  profileImage: string | null;

  // 친구 상태
  status: FriendStatus;

  // 내가 보낸 친구 요청인지 여부
  sentByMe: boolean;

  // 친구 관계 생성 시간
  createdAt: string;
};

// ---------------------------------------------------------
// 친구 요청 DTO
// ---------------------------------------------------------

export type FriendRequest = {
  receiverEmail: string;
};

// =========================================================
// 친구 요청 보내기
// POST /api/friends
// =========================================================

export async function sendFriendRequest(
  receiverEmail: string,
): Promise<Friend> {
  const { data } = await apiClient.post<Friend>(
    '/api/friends',
    {
      receiverEmail,
    },
  );

  return data;
}

// =========================================================
// 내 친구 목록
// GET /api/friends
// =========================================================

export async function getFriends(): Promise<Friend[]> {
  const { data } = await apiClient.get<Friend[]>(
    '/api/friends',
  );

  return data;
}

// =========================================================
// 받은 친구 요청 목록
// GET /api/friends/requests/received
// =========================================================

export async function getReceivedFriendRequests(): Promise<
  Friend[]
> {
  const { data } = await apiClient.get<Friend[]>(
    '/api/friends/requests/received',
  );

  return data;
}

// =========================================================
// 보낸 친구 요청 목록
// GET /api/friends/requests/sent
// =========================================================

export async function getSentFriendRequests(): Promise<
  Friend[]
> {
  const { data } = await apiClient.get<Friend[]>(
    '/api/friends/requests/sent',
  );

  return data;
}

// =========================================================
// 친구 요청 수락
// PATCH /api/friends/{friendId}/accept
// =========================================================

export async function acceptFriendRequest(
  friendId: number,
): Promise<Friend> {
  const { data } = await apiClient.patch<Friend>(
    `/api/friends/${friendId}/accept`,
  );

  return data;
}

// =========================================================
// 친구 요청 거절
// PATCH /api/friends/{friendId}/reject
// =========================================================

export async function rejectFriendRequest(
  friendId: number,
): Promise<string> {
  const { data } = await apiClient.patch<string>(
    `/api/friends/${friendId}/reject`,
  );

  return data;
}

// =========================================================
// 친구 삭제
// DELETE /api/friends/{friendId}
// =========================================================

export async function deleteFriend(
  friendId: number,
): Promise<string> {
  const { data } = await apiClient.delete<string>(
    `/api/friends/${friendId}`,
  );

  return data;
}