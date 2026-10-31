
import { apiClient } from '@/api/client';
import type { Planner, PlannerDetail } from '@/api/planner';

export type PlannerShareResponse = {
  shareToken: string;
  sharePath: string;
};

export type PlannerSharePreview = {
  title: string;
  startDate: string;
  endDate: string;
  ownerNickname: string;
  totalBudget: number | null;
  coverImageUrl: string | null;
  region: string | null;
  themes: string[];
  companionType: string | null;
  details: PlannerDetail[];
  readOnly: boolean;
};

export async function createPlannerShare(
  plannerId: number,
): Promise<PlannerShareResponse> {
  const { data } = await apiClient.post<PlannerShareResponse>(
    `/api/planners/${plannerId}/share`,
  );

  return data;
}

export async function getPlannerSharePreview(
  shareToken: string,
): Promise<PlannerSharePreview> {
  const { data } = await apiClient.get<PlannerSharePreview>(
    `/api/planners/share/${encodeURIComponent(shareToken)}`,
  );

  return data;
}

export async function importSharedPlanner(
  shareToken: string,
): Promise<Planner> {
  const { data } = await apiClient.post<Planner>(
    `/api/planners/share/${encodeURIComponent(shareToken)}/import`,
  );

  return data;
}

export async function revokePlannerShare(
  plannerId: number,
): Promise<void> {
  await apiClient.delete(
    `/api/planners/${plannerId}/share`,
  );
}
