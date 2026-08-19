import { usePersistedState } from '@/hooks/usePersistedState';

export type AiRecommendDraft = {
  place: string | null;
  duration: string | null; // "2박 3일" 같은 라벨
  companions: string | null;
  themes: string[];
  travelIntensity: string | null;
  budget: string | null; // 원 단위 숫자 문자열, "상관없음"이면 null
};

const DEFAULT_DRAFT: AiRecommendDraft = {
  place: null,
  duration: null,
  companions: null,
  themes: [],
  travelIntensity: null,
  budget: null,
};

/** AI 추천 마법사 1~6단계에서 고른 값들을 한 곳에 모아서, 로딩 화면에서 실제 API 호출할 때 씀. */
export function useAiRecommendDraft() {
  return usePersistedState<AiRecommendDraft>('ai-recommend-draft', DEFAULT_DRAFT);
}

const DURATION_TO_DAYS: Record<string, number> = {
  '당일 치기': 1,
  '1박 2일': 2,
  '2박 3일': 3,
  '3박 4일': 4,
  '4박 5일': 5,
  '5박 6일': 6,
  '일주 이상': 7,
  '이주 이상': 14,
};

export function durationLabelToDays(label: string | null): number {
  if (!label) return 3;
  return DURATION_TO_DAYS[label] ?? 3;
}
