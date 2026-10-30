import { apiClient } from '@/api/client';
import type { PlaceType } from '@/api/search';


// =========================================================
// AI 일정 생성 요청
//
// Spring Boot / Python FastAPI와 동일한 구조
// =========================================================

export type AiPlanRequest = {
  // 여행 지역
  // 예: "서울", "부산", "대전"
  place: string;

  // 여행 일수
  // 예: 1, 2, 3
  duration: number;

  // 여행 테마
  // 예: ["맛집", "힐링"]
  themes: string[];
};


// =========================================================
// AI 추천 일정 한 항목
// =========================================================

export type AiPlanRecommendedItem = {
  dayNumber: number;
  travelOrder: number;

  // PLACE / RESTAURANT / ACCOMMODATION
  placeType: PlaceType;

  // 실제 DB PK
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
  {
    timeout: 120000,
  },
);

  if (data.status !== 'success') {
    throw new Error(
      data.message || 'AI 여행 일정 생성에 실패했습니다.',
    );
  }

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