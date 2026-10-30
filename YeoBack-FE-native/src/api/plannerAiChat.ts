import { apiClient } from '@/api/client';

export type PlannerAiHistory = {
  role: 'user' | 'assistant';
  content: string;
};

export type PlannerAiProposedChange = {
  action:
    | 'ADD'
    | 'REMOVE'
    | 'MOVE'
    | 'REORDER'
    | 'UPDATE_DURATION'
    | 'UPDATE_TIME';

  detailId?: number | null;
  dayNumber?: number | null;
  travelOrder?: number | null;
  placeType?: string | null;
  placeId?: number | null;
  customTitle?: string | null;
  duration?: string | null;
  time?: string | null;
  reason?: string | null;
};

export type PlannerAiChatResponse = {
  answer: string;
  needsConfirmation: boolean;
  proposedChanges: PlannerAiProposedChange[];
  warnings: string[];
};

export type PlannerExpectedDetail = {
  detailId: number;
  dayNumber: number;
  travelOrder: number;
};

export type PlannerAiApplyResponse = {
  message: string;
  appliedCount: number;
  details: PlannerExpectedDetail[];
};

export async function chatWithPlannerAi(
  plannerId: number,
  message: string,
  history: PlannerAiHistory[],
): Promise<PlannerAiChatResponse> {
  const { data } = await apiClient.post<PlannerAiChatResponse>(
    `/api/planners/${plannerId}/ai/chat`,
    {
      message,
      history,
    },
    {
      timeout: 120000,
    },
  );

  return data;
}

export async function applyPlannerAiChanges(
  plannerId: number,
  proposedChanges: PlannerAiProposedChange[],
  expectedDetails: PlannerExpectedDetail[],
): Promise<PlannerAiApplyResponse> {
  const { data } = await apiClient.post<PlannerAiApplyResponse>(
    `/api/planners/${plannerId}/ai/apply`,
    {
      proposedChanges,
      expectedDetails,
    },
  );

  return data;
}

const listeners = new Set<(plannerId: number) => void>();

export function subscribePlannerAiApplied(
  listener: (plannerId: number) => void,
): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function notifyPlannerAiApplied(
  plannerId: number,
): void {
  listeners.forEach((listener) => listener(plannerId));
}