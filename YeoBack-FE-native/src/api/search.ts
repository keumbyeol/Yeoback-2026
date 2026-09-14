import { apiClient } from '@/api/client';

export type PlaceType =
  | 'PLACE'
  | 'RESTAURANT'
  | 'ACCOMMODATION';

export type SearchSort =
  | 'default'
  | 'name'
  | 'popular';

export type SearchResult = {
  type: PlaceType;

  id: number;

  name: string;

  category: string;

  address: string;

  latitude: number;

  longitude: number;

  imageUrl: string | null;

  likeCount: number;
};

export type SearchParams = {
  keyword?: string;

  region?: string;

  /**
   * PLACE / RESTAURANT / ACCOMMODATION
   */
  type?: PlaceType;

  /**
   * PLACE 검색에서만 사용
   *
   * 예:
   * 관광명소
   * 문화시설
   * 행사/공연/축제
   * 레포츠
   */
  placeCategory?: string;

  /**
   * true면 이미지 있는 결과만
   */
  imageOnly?: boolean;

  /**
   * default / name / popular
   */
  sort?: SearchSort;
};


/**
 * 통합 검색
 */
export async function searchPlaces(
  params: SearchParams = {},
) {
  const { data } =
    await apiClient.get<SearchResult[]>(
      '/api/search',
      {
        params,
      },
    );

  return data;
}


/**
 * 관광지 목록
 */
export async function getAllPlaces(
  params: {
    region?: string;
    placeCategory?: string;
    imageOnly?: boolean;
    sort?: SearchSort;
  } = {},
) {
  const { data } =
    await apiClient.get<SearchResult[]>(
      '/api/search/places',
      {
        params,
      },
    );

  return data;
}


/**
 * 음식점 목록
 */
export async function getAllRestaurants(
  params: {
    region?: string;
    imageOnly?: boolean;
    sort?: SearchSort;
  } = {},
) {
  const { data } =
    await apiClient.get<SearchResult[]>(
      '/api/search/restaurants',
      {
        params,
      },
    );

  return data;
}


/**
 * 숙소 목록
 */
export async function getAllAccommodations(
  params: {
    region?: string;
    imageOnly?: boolean;
    sort?: SearchSort;
  } = {},
) {
  const { data } =
    await apiClient.get<SearchResult[]>(
      '/api/search/accommodations',
      {
        params,
      },
    );

  return data;
}