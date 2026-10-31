import { apiClient } from '@/api/client';

export type PlannerActivityAction =
  | 'CREATED'
  | 'UPDATED'
  | 'DELETED';

// 활동 대상 유형
export type PlannerActivityTarget =
  | 'SCHEDULE'
  | 'GROUP_FUND'
  | 'PERSONAL_ADVANCE';

export interface PlannerActivity {
  logId: number;
  plannerId: number;
  userId: number;
  userName: string;
  actionType: PlannerActivityAction;
  targetType: PlannerActivityTarget;
  targetId: number | null;
  targetName: string;
  createdAt: string;
}

export async function getPlannerActivities(
  plannerId: number,
  limit: number = 10
): Promise<PlannerActivity[]> {
  const safeLimit = Math.max(1, Math.min(limit, 50));

  const response = await apiClient.get<PlannerActivity[]>(
    `/api/planners/${plannerId}/activities`,
    {
      params: {
        limit: safeLimit,
      },
    }
  );

  return response.data;
}