import { apiClient } from '@/lib/api/client';
import type { PlaceType } from '@/lib/api/search';

export type AiPlanRequest = {
  place: string;
  duration: number;
  companions: string;
  themes: string[];
  travelIntensity: string;
  budget: string;
};

export type AiPlanRecommendedItem = {
  dayNumber: number;
  travelOrder: number;
  placeType: PlaceType;
  placeId: number;
  title: string;
  location: string;
  imageUrl: string;
  duration: string;
  price: string;
  currency: string;
  memo: string;
};

export type AiPlanResponse = {
  status: string;
  place: string;
  duration: number;
  recommendedDetails: AiPlanRecommendedItem[];
};

export async function generateAiPlan(payload: AiPlanRequest) {
  const { data } = await apiClient.post<AiPlanResponse>('/api/travel/ai-plan', payload);
  return data;
}
