import {
  apiClient,
} from '@/api/client';


// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export type FriendStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED';


export type Friend = {
  friendId:
    number;

  email:
    string;

  nickname:
    string;

  // User의 프로필 이미지
  profileImage:
    string | null;

  status:
    FriendStatus;

  sentByMe:
    boolean;

  createdAt:
    string;
};


export type FriendRequest = {
  receiverEmail:
    string;
};


// -----------------------------------------------------------------------------
// 친구 요청 보내기
// POST /api/friends
// -----------------------------------------------------------------------------

export async function sendFriendRequest(
  receiverEmail:
    string,
) {

  const {
    data,
  } =
    await apiClient.post<
      Friend
    >(
      '/api/friends',

      {
        receiverEmail,
      },
    );


  return data;
}


// -----------------------------------------------------------------------------
// 내 친구 목록
// GET /api/friends
// -----------------------------------------------------------------------------

export async function getFriends() {

  const {
    data,
  } =
    await apiClient.get<
      Friend[]
    >(
      '/api/friends',
    );


  return data;
}


// -----------------------------------------------------------------------------
// 받은 친구 요청 목록
// GET /api/friends/requests/received
// -----------------------------------------------------------------------------

export async function getReceivedFriendRequests() {

  const {
    data,
  } =
    await apiClient.get<
      Friend[]
    >(
      '/api/friends/requests/received',
    );


  return data;
}


// -----------------------------------------------------------------------------
// 보낸 친구 요청 목록
// GET /api/friends/requests/sent
// -----------------------------------------------------------------------------

export async function getSentFriendRequests() {

  const {
    data,
  } =
    await apiClient.get<
      Friend[]
    >(
      '/api/friends/requests/sent',
    );


  return data;
}


// -----------------------------------------------------------------------------
// 친구 요청 수락
// PATCH /api/friends/{friendId}/accept
// -----------------------------------------------------------------------------

export async function acceptFriendRequest(
  friendId:
    number,
) {

  const {
    data,
  } =
    await apiClient.patch<
      Friend
    >(
      `/api/friends/${friendId}/accept`,
    );


  return data;
}


// -----------------------------------------------------------------------------
// 친구 요청 거절
// PATCH /api/friends/{friendId}/reject
// -----------------------------------------------------------------------------

export async function rejectFriendRequest(
  friendId:
    number,
) {

  const {
    data,
  } =
    await apiClient.patch<
      string
    >(
      `/api/friends/${friendId}/reject`,
    );


  return data;
}


// -----------------------------------------------------------------------------
// 친구 삭제
// DELETE /api/friends/{friendId}
// -----------------------------------------------------------------------------

export async function deleteFriend(
  friendId:
    number,
) {

  const {
    data,
  } =
    await apiClient.delete<
      string
    >(
      `/api/friends/${friendId}`,
    );


  return data;
}