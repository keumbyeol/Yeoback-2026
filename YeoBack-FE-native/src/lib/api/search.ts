import { apiClient } from '@/lib/api/client';

export type PlaceType = 'PLACE' | 'RESTAURANT' | 'ACCOMMODATION';

export type SearchResult = {
  type: PlaceType;
  id: number;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
};

type SearchParams = {
  keyword?: string;
  region?: string;
  category?: PlaceType;
};

export async function searchPlaces(params: SearchParams) {
  const { data } = await apiClient.get<SearchResult[]>('/api/search', { params });
  return data;
}

export async function getAllPlaces(region?: string) {
  const { data } = await apiClient.get<SearchResult[]>('/api/search/places', { params: { region } });
  return data;
}

export async function getAllRestaurants(region?: string) {
  const { data } = await apiClient.get<SearchResult[]>('/api/search/restaurants', { params: { region } });
  return data;
}

export async function getAllAccommodations(region?: string) {
  const { data } = await apiClient.get<SearchResult[]>('/api/search/accommodations', { params: { region } });
  return data;
}