import {
  apiClient,
} from '@/api/client';


// =============================================================================
// 알림 타입
// =============================================================================

export type NotificationType =
  | 'FRIEND_REQUEST'
  | 'FRIEND_ACCEPTED'
  | 'PLANNER_INVITATION'
  | 'PLANNER_INVITATION_ACCEPTED';


// =============================================================================
// 요청 처리 상태
//
// NONE
// -> 수락 / 거절이 필요 없는 일반 알림
//
// PENDING
// -> 아직 수락 / 거절하지 않은 요청
//
// ACCEPTED
// -> 수락 완료
//
// REJECTED
// -> 거절 완료
// =============================================================================

export type NotificationActionStatus =
  | 'NONE'
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED';


// =============================================================================
// 알림
// =============================================================================

export type Notification = {

  notificationId:
    number;


  // ---------------------------------------------------------------------------
  // 알림 종류
  // ---------------------------------------------------------------------------

  type:
    NotificationType;


  // ---------------------------------------------------------------------------
  // 화면에 표시할 메시지
  // ---------------------------------------------------------------------------

  message:
    string;


  // ---------------------------------------------------------------------------
  // 알림과 연결된 데이터의 ID
  //
  // FRIEND_REQUEST
  // -> friendId
  //
  // PLANNER_INVITATION
  // -> invitationId
  //
  // FRIEND_ACCEPTED
  // -> friendId
  //
  // PLANNER_INVITATION_ACCEPTED
  // -> invitationId
  // ---------------------------------------------------------------------------

  referenceId:
    number | null;


  // ---------------------------------------------------------------------------
  // 요청 처리 상태
  //
  // FRIEND_REQUEST
  // PLANNER_INVITATION
  //
  // 위 두 요청형 알림은:
  //
  // PENDING
  // ACCEPTED
  // REJECTED
  //
  // 일반 알림은:
  //
  // NONE
  // ---------------------------------------------------------------------------

  actionStatus:
    NotificationActionStatus;


  // ---------------------------------------------------------------------------
  // 읽음 여부
  // ---------------------------------------------------------------------------

  read:
    boolean;


  // ---------------------------------------------------------------------------
  // 생성 시간
  // ---------------------------------------------------------------------------

  createdAt:
    string;
};


// =============================================================================
// 읽지 않은 알림 개수 응답
// =============================================================================

export type UnreadNotificationCount = {

  count:
    number;
};


// =============================================================================
// 전체 알림 조회
//
// GET /api/notifications
// =============================================================================

export async function getNotifications():
Promise<Notification[]> {

  const {
    data,
  } =
    await apiClient.get<
      Notification[]
    >(
      '/api/notifications',
    );


  return data;
}


// =============================================================================
// 읽지 않은 알림 조회
//
// GET /api/notifications/unread
// =============================================================================

export async function getUnreadNotifications():
Promise<Notification[]> {

  const {
    data,
  } =
    await apiClient.get<
      Notification[]
    >(
      '/api/notifications/unread',
    );


  return data;
}


// =============================================================================
// 읽지 않은 알림 개수
//
// GET /api/notifications/unread-count
//
// response:
//
// {
//   count: 3
// }
// =============================================================================

export async function getUnreadNotificationCount():
Promise<number> {

  const {
    data,
  } =
    await apiClient.get<
      UnreadNotificationCount
    >(
      '/api/notifications/unread-count',
    );


  return data.count;
}


// =============================================================================
// 알림 하나 읽음 처리
//
// PATCH /api/notifications/{notificationId}/read
// =============================================================================

export async function readNotification(
  notificationId:
    number,
):
Promise<Notification> {

  const {
    data,
  } =
    await apiClient.patch<
      Notification
    >(
      `/api/notifications/${notificationId}/read`,
    );


  return data;
}


// =============================================================================
// 모든 알림 읽음 처리
//
// PATCH /api/notifications/read-all
// =============================================================================

export async function readAllNotifications():
Promise<void> {

  await apiClient.patch(
    '/api/notifications/read-all',
  );
}