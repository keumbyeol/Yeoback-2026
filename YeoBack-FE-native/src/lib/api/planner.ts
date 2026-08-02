import { apiClient } from '@/lib/api/client';

export type Planner = {
  plannerId: number;
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
  inviteCode: string;
  ownerNickname: string;
};

type CreatePlannerPayload = {
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
};

export async function getMyPlanners() {
  const { data } = await apiClient.get<Planner[]>('/api/planners');
  return data;
}

export async function createPlanner(payload: CreatePlannerPayload) {
  const { data } = await apiClient.post<Planner>('/api/planners', payload);
  return data;
}
