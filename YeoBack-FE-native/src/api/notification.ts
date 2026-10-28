import { apiClient } from '@/api/client';

// =============================================================================
// 알림 타입
// =============================================================================

export type NotificationType =
  | 'FRIEND_REQUEST'
  | 'FRIEND_ACCEPTED'
  | 'PLANNER_INVITATION'
  | 'PLANNER_INVITATION_ACCEPTED'
  | 'SETTLEMENT_TRANSFER_REQUEST'
  | 'SETTLEMENT_TRANSFER_ACCEPTED'
  | 'SETTLEMENT_TRANSFER_REJECTED'
  | 'GROUP_CONTRIBUTION_REQUEST'
  | 'GROUP_CONTRIBUTION_ACCEPTED'
  | 'GROUP_CONTRIBUTION_REJECTED';

// =============================================================================
// 요청 처리 상태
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
  notificationId: number;
  type: NotificationType;
  message: string;

  // 친구 요청, 여행 초대 또는 정산 요청과 연결된 데이터 ID
  referenceId: number | null;

  actionStatus: NotificationActionStatus;
  read: boolean;
  createdAt: string;
};

// =============================================================================
// 읽지 않은 알림 개수 응답
// =============================================================================

export type UnreadNotificationCount = {
  count: number;
};

// =============================================================================
// 전체 알림 조회
// GET /api/notifications
// =============================================================================

export async function getNotifications(): Promise<Notification[]> {
  const { data } = await apiClient.get<Notification[]>(
    '/api/notifications',
  );

  return data;
}

// =============================================================================
// 읽지 않은 알림 조회
// GET /api/notifications/unread
// =============================================================================

export async function getUnreadNotifications(): Promise<Notification[]> {
  const { data } = await apiClient.get<Notification[]>(
    '/api/notifications/unread',
  );

  return data;
}

// =============================================================================
// 읽지 않은 알림 개수
// GET /api/notifications/unread-count
// =============================================================================

export async function getUnreadNotificationCount(): Promise<number> {
  const { data } = await apiClient.get<UnreadNotificationCount>(
    '/api/notifications/unread-count',
  );

  return data.count;
}

// =============================================================================
// 알림 하나 읽음 처리
// PATCH /api/notifications/{notificationId}/read
// =============================================================================

export async function readNotification(
  notificationId: number,
): Promise<Notification> {
  const { data } = await apiClient.patch<Notification>(
    `/api/notifications/${notificationId}/read`,
  );

  return data;
}

// =============================================================================
// 모든 알림 읽음 처리
// PATCH /api/notifications/read-all
// =============================================================================

export async function readAllNotifications(): Promise<void> {
  await apiClient.patch('/api/notifications/read-all');
}

// =============================================================================
// 정산 요청 알림인지 확인
// =============================================================================

export function isSettlementRequestNotification(
  notification: Notification,
): boolean {
  return (
    notification.type === 'SETTLEMENT_TRANSFER_REQUEST' ||
    notification.type === 'GROUP_CONTRIBUTION_REQUEST'
  );
}

// =============================================================================
// 정산 요청 알림 수락
// PATCH /api/notifications/{notificationId}/accept
//
// 백엔드 응답: 204 No Content
// =============================================================================

export async function acceptSettlementNotification(
  notificationId: number,
): Promise<void> {
  await apiClient.patch(
    `/api/notifications/${notificationId}/accept`,
  );
}

// =============================================================================
// 정산 요청 알림 거절
// PATCH /api/notifications/{notificationId}/reject
//
// 백엔드 응답: 204 No Content
// =============================================================================

export async function rejectSettlementNotification(
  notificationId: number,
): Promise<void> {
  await apiClient.patch(
    `/api/notifications/${notificationId}/reject`,
  );
}