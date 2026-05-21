import axiosInstance from './axiosInstance';
import type { TravelStyle, TripDuration, TravelPlan, Place } from '../types/travel';

export interface GenerateAIPlanRequest {
  cities: string[];
  styles: TravelStyle[];
  duration: TripDuration;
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

export const generateAIPlan = (data: GenerateAIPlanRequest) =>
  axiosInstance.post<TravelPlan>('/plans/ai-generate', data);

export const getPlanById = (planId: string) =>
  axiosInstance.get<TravelPlan>(`/plans/${planId}`);

export const savePlan = (data: SavePlanRequest) =>
  axiosInstance.post<TravelPlan>('/plans', data);

export const getMyPlans = () =>
  axiosInstance.get<TravelPlan[]>('/plans');

export const searchPlaces = (params: SearchPlacesParams) =>
  axiosInstance.get<Place[]>('/places/search', { params });
