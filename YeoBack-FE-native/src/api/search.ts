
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
 * 검색 전용 지역 목록 조회
 *
 * GET /api/search/regions
 *
 * Spring Boot에서 직접 DB 지역 목록을 조회합니다.
 * Python AI 서버를 사용하지 않습니다.
 *
 * 응답 예시:
 * ["서울", "부산", "경기", "제주"]
 */
export async function getSearchRegions(): Promise<string[]> {
  const { data } = await apiClient.get<string[]>(
    '/api/search/regions',
  );

  return data;
}

/**
 * 통합 검색
 */
export async function searchPlaces(
  params: SearchParams = {},
): Promise<SearchResult[]> {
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
): Promise<SearchResult[]> {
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
): Promise<SearchResult[]> {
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
): Promise<SearchResult[]> {
  const { data } =
    await apiClient.get<SearchResult[]>(
      '/api/search/accommodations',
      {
        params,
      },
    );

  return data;
}
