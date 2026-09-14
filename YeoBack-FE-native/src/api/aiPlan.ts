import { apiClient } from '@/api/client';
import type { PlaceType } from '@/api/search';


// =========================================================
// AI 일정 생성 요청
// =========================================================

export type AiPlanRequest = {
  place: string;
  duration: number;
  companions: string;
  themes: string[];
  travelIntensity: string;
  budget: string;
};


// =========================================================
// AI 추천 일정 한 항목
// =========================================================

export type AiPlanRecommendedItem = {
  dayNumber: number;
  travelOrder: number;

  placeType: PlaceType;
  placeId: number;

  // DB 실제 데이터
  title: string;
  location: string | null;
  imageUrl: string | null;

  // AI 생성 데이터
  duration: string | null;
  price: string | null;
  currency: string | null;

  // TravelDetail.memo
  memo: string | null;
};


// =========================================================
// AI 일정 생성 응답
// =========================================================

export type AiPlanResponse = {
  status: string;
  place: string;
  duration: number;
  recommendedDetails: AiPlanRecommendedItem[];

  message: string | null;
};


// =========================================================
// AI 사용 가능 지역 응답
// =========================================================

export type AiRegionResponse = {
  status: string;
  regions: string[];
  message: string | null;
};


// =========================================================
// AI 일정 생성
//
// React Native
//     ↓
// Spring Boot
// POST /api/travel/ai-plan
//     ↓
// Python FastAPI
//     ↓
// Gemini
// =========================================================

export async function generateAiPlan(
  payload: AiPlanRequest,
): Promise<AiPlanResponse> {
  const { data } = await apiClient.post<AiPlanResponse>(
    '/api/travel/ai-plan',
    payload,
  );

  return data;
}


// =========================================================
// AI 사용 가능 지역 조회
//
// React Native
//     ↓
// Spring Boot
// GET /api/travel/ai-regions
//     ↓
// Python FastAPI
//     ↓
// DB
// =========================================================

export async function getAiRegions(): Promise<string[]> {
  const { data } = await apiClient.get<AiRegionResponse>(
    '/api/travel/ai-regions',
  );

  if (data.status !== 'success') {
    throw new Error(
      data.message || 'AI 여행 가능 지역을 불러오지 못했습니다.',
    );
  }

  return data.regions;
}