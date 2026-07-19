import axiosInstance from './axiosInstance';
import type { TravelStyle, TripDuration, TravelPlan, Place, DayPlan, PlaceCategory } from '../types/travel';

export interface AIRecommendedDetail {
  dayNumber: number;
  travelOrder: number;
  placeName: string;
  location: string;
  admissionFee: string;
  seasonTip: string;
  recommendFood: string;
  clothingGuide: string;
}

export interface AIGenerateRequest {
  status: string;
  region: string;
  totalDays: number;
  recommendedDetails: AIRecommendedDetail[];
}

export interface AIGenerateResponse {
  id?: string;
  status: string;
  region: string;
  totalDays: number;
  recommendedDetails: AIRecommendedDetail[];
}

export interface GenerateAIPlanRequest {
  cities: string[];
  styles: TravelStyle[];
  duration: TripDuration;
  budgetRange:string;
}

export interface SearchPlacesParams {
  query?: string;
  category?: string;
  city?: string;
}

export interface SavePlanRequest {
  title: string;
  cities: string[];
  duration: TripDuration;
  styles: TravelStyle[];
  days: TravelPlan['days'];
  startDate?: string;
  endDate?: string;
}

const DURATION_DAYS: Record<TripDuration, number> = {
  '당일치기': 1,
  '1박 2일': 2,
  '2박 3일': 3,
  '3박 4일': 4,
  '4박 5일': 5,
  '5박 6일': 6,
};

const parseAdmissionFee = (fee: string): number | undefined => {
  if (!fee) return undefined;
  if (fee.trim() === '무료' || fee.trim() === '0') return 0;
  const match = fee.match(/[\d,]+/);
  return match ? parseInt(match[0].replace(/,/g, ''), 10) : undefined;
};

export const convertAIResponseToDays = (response: AIGenerateResponse): DayPlan[] => {
  const details = response.recommendedDetails;
  if (!Array.isArray(details) || details.length === 0) {
    console.warn('[AI 응답 확인] recommendedDetails가 비어있거나 배열이 아님:', response);
    return [];
  }
  const grouped: Record<number, AIRecommendedDetail[]> = {};
  for (const detail of details) {
    if (!grouped[detail.dayNumber]) grouped[detail.dayNumber] = [];

    grouped[detail.dayNumber].push(detail);
  }
  return Object.keys(grouped)
    .map(Number)
    .sort((a, b) => a - b)
    .map((dayNum) => ({
      day: dayNum,
      places: grouped[dayNum]
        .sort((a, b) => a.travelOrder - b.travelOrder)
        .map((detail, idx) => ({
          id: `ai-${dayNum}-${detail.travelOrder}-${idx}`,
          name: detail.placeName,
          category: '관광지' as PlaceCategory,
          address: detail.location,
          entranceFee: parseAdmissionFee(detail.admissionFee),
          lat: 0,
          lng: 0,
          seasonTip: detail.seasonTip || undefined,
          recommendFood: detail.recommendFood || undefined,
          clothingGuide: detail.clothingGuide || undefined,
        } satisfies Place)),
    }));
};

export const generateAIPlan = (data: GenerateAIPlanRequest) => {
  return axiosInstance.post<AIGenerateResponse>('/ai/generate-plan', {
    region: data.cities.join(', '),
    totalDays: DURATION_DAYS[data.duration],
    styles: data.styles,
    budgetRange:data.budgetRange
  });
};

export const getPlanById = (planId: string) =>
  axiosInstance.get<TravelPlan>(`/plans/${planId}`);

export const savePlan = (data: SavePlanRequest) =>
  axiosInstance.post<TravelPlan>('/plans', data);

export const getMyPlans = () =>
  axiosInstance.get<TravelPlan[]>('/plans');

export const searchPlaces = (params: SearchPlacesParams) =>
  axiosInstance.get<Place[]>('/places/search', { params });
