import { apiClient } from '@/lib/api/client';

export type Planner = {
  plannerId: number;
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
  inviteCode: string;
  ownerNickname: string;
  totalBudget: number | null;
};

export type PlannerMember = {
  memberId: number;
  email: string;
  nickname: string;
  role: string; // 'Owner' | 'Member'
};

export type PlannerDetail = {
  detailId: number;
  placeType: 'PLACE' | 'RESTAURANT' | 'ACCOMMODATION' | null;
  placeId: number | null;
  placeName: string | null;
  placeAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  imageUrl: string | null;
  customTag: string | null;
  duration: string | null;
  price: string | null;
  currency: string | null;
  dayNumber: number;
  travelOrder: number;
  memo: string;
};

export type ExpenseCategory = '숙소' | '식비' | '교통' | '관광' | '기타';

export type PlannerExpense = {
  expenseId: number;
  date: string | null;
  time: string | null;
  place: string | null;
  amount: number | null;
  category: ExpenseCategory | null;
  memo: string | null;
  itemOrder: number | null;
};

export type PlannerWithDetails = Planner & {
  details: PlannerDetail[];
  members: PlannerMember[];
  expenses: PlannerExpense[];
};

type CreatePlannerPayload = {
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
  totalBudget?: number;
};

type UpdatePlannerPayload = CreatePlannerPayload;

type AddDetailPayload = {
  // 실제 DB 장소를 참조하면 placeType+placeId, 자유입력이면 customTitle(+customLocation/customTag)
  placeType?: 'PLACE' | 'RESTAURANT' | 'ACCOMMODATION';
  placeId?: number;
  customTitle?: string;
  customLocation?: string;
  customTag?: string;
  duration?: string;
  price?: string;
  currency?: string;
  dayNumber: number;
  travelOrder: number;
  memo?: string;
};

type UpdateDetailPayload = {
  dayNumber: number;
  travelOrder: number;
  memo?: string;
  customTitle?: string;
  customLocation?: string;
  customTag?: string;
  duration?: string;
  price?: string;
  currency?: string;
};

type AddExpensePayload = {
  date?: string;
  time?: string;
  place?: string;
  amount?: number;
  category?: ExpenseCategory;
  memo?: string;
  itemOrder?: number;
};

type UpdateExpensePayload = AddExpensePayload;

export async function getMyPlanners() {
  const { data } = await apiClient.get<Planner[]>('/api/planners');
  return data;
}

export async function getJoinedPlanners() {
  const { data } = await apiClient.get<Planner[]>('/api/planners/joined');
  return data;
}

export async function getSharedPlanners() {
  const { data } = await apiClient.get<Planner[]>('/api/planners/shared');
  return data;
}

export async function createPlanner(payload: CreatePlannerPayload) {
  const { data } = await apiClient.post<Planner>('/api/planners', payload);
  return data;
}

export async function getPlanner(plannerId: number) {
  const { data } = await apiClient.get<PlannerWithDetails>(`/api/planners/${plannerId}`);
  return data;
}

export async function updatePlanner(plannerId: number, payload: UpdatePlannerPayload) {
  const { data } = await apiClient.put<Planner>(`/api/planners/${plannerId}`, payload);
  return data;
}

export async function deletePlanner(plannerId: number) {
  await apiClient.delete(`/api/planners/${plannerId}`);
}

export async function copyPlanner(plannerId: number) {
  const { data } = await apiClient.post<Planner>(`/api/planners/${plannerId}/copy`);
  return data;
}

export async function joinPlanner(inviteCode: string) {
  const { data } = await apiClient.post<Planner>('/api/planners/join', { inviteCode });
  return data;
}

export async function removeMember(plannerId: number, targetEmail: string) {
  await apiClient.delete(`/api/planners/${plannerId}/members/${encodeURIComponent(targetEmail)}`);
}

export async function leavePlanner(plannerId: number) {
  await apiClient.delete(`/api/planners/${plannerId}/leave`);
}

export async function addDetail(plannerId: number, payload: AddDetailPayload) {
  const { data } = await apiClient.post<PlannerDetail>(`/api/planners/${plannerId}/details`, payload);
  return data;
}

export async function updateDetail(detailId: number, payload: UpdateDetailPayload) {
  const { data } = await apiClient.put<PlannerDetail>(`/api/planners/details/${detailId}`, payload);
  return data;
}

export async function deleteDetail(detailId: number) {
  await apiClient.delete(`/api/planners/details/${detailId}`);
}

export async function addExpense(plannerId: number, payload: AddExpensePayload) {
  const { data } = await apiClient.post<PlannerExpense>(`/api/planners/${plannerId}/expenses`, payload);
  return data;
}

export async function updateExpense(expenseId: number, payload: UpdateExpensePayload) {
  const { data } = await apiClient.put<PlannerExpense>(`/api/planners/expenses/${expenseId}`, payload);
  return data;
}

export async function deleteExpense(expenseId: number) {
  await apiClient.delete(`/api/planners/expenses/${expenseId}`);
}
