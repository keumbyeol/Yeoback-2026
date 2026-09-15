import { apiClient } from './client';

/**
 * 플래너 일행
 */
export type PlannerMemberRole =
  | 'OWNER'
  | 'MEMBER';

export type PlannerMember = {
  memberId: number;
  userId: number;
  email: string;
  nickname: string;
  profileImage: string | null;
  role: PlannerMemberRole;
};

/**
 * 플래너 초대
 */
export type InvitationType =
  | 'FRIEND'
  | 'EMAIL';

export type InvitationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'EXPIRED';

export type PlannerInvitation = {
  invitationId: number;

  plannerId: number;
  plannerTitle: string;

  inviterEmail: string;
  inviterNickname: string;

  inviteeEmail: string;

  type: InvitationType;
  status: InvitationStatus;

  createdAt: string;
  expiresAt: string | null;
};

/**
 * 친구를 플래너에 초대
 *
 * POST /api/planners/{plannerId}/invitations/friends
 */
export async function inviteFriendToPlanner(
  plannerId: number,
  email: string,
): Promise<PlannerInvitation> {
  const response =
    await apiClient.post<PlannerInvitation>(
      `/api/planners/${plannerId}/invitations/friends`,
      {
        email,
      },
    );

  return response.data;
}

/**
 * 현재 플래너에 참여하고 있는 일행 조회
 *
 * GET /api/planners/{plannerId}/members
 */
export async function getPlannerMembers(
  plannerId: number,
): Promise<PlannerMember[]> {
  const response =
    await apiClient.get<PlannerMember[]>(
      `/api/planners/${plannerId}/members`,
    );

  return response.data;
}

/**
 * OWNER가 특정 일행을 플래너에서 내보내기
 *
 * DELETE /api/planners/{plannerId}/members/{memberId}
 */
export async function removePlannerMember(
  plannerId: number,
  memberId: number,
): Promise<void> {
  await apiClient.delete(
    `/api/planners/${plannerId}/members/${memberId}`,
  );
}

/**
 * 현재 로그인한 사용자가 플래너 나가기
 *
 * OWNER는 나갈 수 없음.
 *
 * DELETE /api/planners/{plannerId}/members/me
 */
export async function leavePlanner(
  plannerId: number,
): Promise<void> {
  await apiClient.delete(
    `/api/planners/${plannerId}/members/me`,
  );
}

/**
 * 내가 받은 PENDING 플래너 초대 조회
 *
 * GET /api/planner-invitations/received
 */
export async function getReceivedPlannerInvitations():
Promise<PlannerInvitation[]> {
  const response =
    await apiClient.get<PlannerInvitation[]>(
      '/api/planner-invitations/received',
    );

  return response.data;
}

/**
 * 플래너 초대 수락
 *
 * PATCH /api/planner-invitations/{invitationId}/accept
 */
export async function acceptPlannerInvitation(
  invitationId: number,
): Promise<PlannerInvitation> {
  const response =
    await apiClient.patch<PlannerInvitation>(
      `/api/planner-invitations/${invitationId}/accept`,
    );

  return response.data;
}

/**
 * 플래너 초대 거절
 *
 * PATCH /api/planner-invitations/{invitationId}/reject
 */
export async function rejectPlannerInvitation(
  invitationId: number,
): Promise<PlannerInvitation> {
  const response =
    await apiClient.patch<PlannerInvitation>(
      `/api/planner-invitations/${invitationId}/reject`,
    );

  return response.data;
}