
import { apiClient } from '@/api/client';

export type PlannerMemberRole = 'OWNER' | 'MEMBER';

export type PlannerMember = {
  memberId: number;
  userId: number;
  email: string;
  nickname: string;
  profileImage: string | null;
  role: PlannerMemberRole;
};

export type InvitationType = 'FRIEND' | 'EMAIL';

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

export type EmailInvitationPreview = {
  plannerTitle: string;
  inviterNickname: string;
  status: InvitationStatus;
  expiresAt: string | null;
};

// 기존 친구 초대
export async function inviteFriendToPlanner(
  plannerId: number,
  email: string,
) {
  const { data } = await apiClient.post<PlannerInvitation>(
    `/api/planners/${plannerId}/invitations/friends`,
    { email },
  );

  return data;
}

// 신규 이메일 초대
export async function inviteEmailToPlanner(
  plannerId: number,
  email: string,
) {
  const { data } = await apiClient.post<PlannerInvitation>(
    `/api/planners/${plannerId}/invitations/email`,
    { email },
  );

  return data;
}

// 기존 플래너 멤버 조회
export async function getPlannerMembers(plannerId: number) {
  const { data } = await apiClient.get<PlannerMember[]>(
    `/api/planners/${plannerId}/members`,
  );

  return data;
}

// 기존 멤버 삭제
export async function removePlannerMember(
  plannerId: number,
  memberId: number,
) {
  const { data } = await apiClient.delete(
    `/api/planners/${plannerId}/members/${memberId}`,
  );

  return data;
}

// 기존 플래너 나가기
export async function leavePlanner(plannerId: number) {
  const { data } = await apiClient.delete(
    `/api/planners/${plannerId}/members/me`,
  );

  return data;
}

// 기존 받은 초대 조회
export async function getReceivedPlannerInvitations() {
  const { data } = await apiClient.get<PlannerInvitation[]>(
    '/api/planner-invitations/received',
  );

  return data;
}

// 기존 친구 초대 수락
export async function acceptPlannerInvitation(
  invitationId: number,
) {
  const { data } = await apiClient.patch<PlannerInvitation>(
    `/api/planner-invitations/${invitationId}/accept`,
  );

  return data;
}

// 기존 친구 초대 거절
export async function rejectPlannerInvitation(
  invitationId: number,
) {
  const { data } = await apiClient.patch<PlannerInvitation>(
    `/api/planner-invitations/${invitationId}/reject`,
  );

  return data;
}

// 신규 이메일 초대 정보 조회
export async function getEmailInvitationPreview(
  token: string,
) {
  const { data } = await apiClient.get<EmailInvitationPreview>(
    '/api/planner-invitations/email/preview',
    {
      params: { token },
    },
  );

  return data;
}

// 신규 이메일 초대 수락
export async function acceptEmailInvitation(
  token: string,
) {
  const { data } = await apiClient.patch<PlannerInvitation>(
    '/api/planner-invitations/email/accept',
    null,
    {
      params: { token },
    },
  );

  return data;
}

// 신규 이메일 초대 거절
export async function rejectEmailInvitation(
  token: string,
) {
  const { data } = await apiClient.patch<PlannerInvitation>(
    '/api/planner-invitations/email/reject',
    null,
    {
      params: { token },
    },
  );

  return data;
}
