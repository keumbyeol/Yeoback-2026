import {
  usePersistedState,
} from '@/common/hooks/usePersistedState';


// =========================================================
// AI 추천 일정 선택 데이터
//
// 장소 / 기간 / 테마
// =========================================================

export type AiRecommendDraft = {
  place: string | null;

  /**
   * 예:
   * "당일 치기"
   * "1박 2일"
   * "2박 3일"
   */
  duration: string | null;

  themes: string[];
};


// =========================================================
// 기본값
// =========================================================

export const DEFAULT_AI_RECOMMEND_DRAFT:
  AiRecommendDraft = {
    place: null,

    duration: null,

    themes: [],
  };


// =========================================================
// Persisted State
// =========================================================

// 기존 6단계 저장 데이터와 구분하기 위해
// 새로운 저장 키 사용
const AI_RECOMMEND_DRAFT_KEY =
  'ai-recommend-draft-v2';


/**
 * AI 추천 1~3단계에서 선택한 값을
 * 하나의 persisted state로 공유한다.
 *
 * 반환값:
 *
 * const [
 *   draft,
 *   setDraft,
 *   draftReady,
 * ] = useAiRecommendDraft();
 */
export function useAiRecommendDraft() {
  return usePersistedState<AiRecommendDraft>(
    AI_RECOMMEND_DRAFT_KEY,
    DEFAULT_AI_RECOMMEND_DRAFT,
  );
}


// =========================================================
// 기간 → 실제 여행 일수
// =========================================================

const DURATION_TO_DAYS:
  Record<string, number> = {
    '당일 치기': 1,

    '1박 2일': 2,

    '2박 3일': 3,

    '3박 4일': 4,

    '4박 5일': 5,

    '5박 6일': 6,

    '일주 이상': 7,

    '이주 이상': 14,
  };


export function durationLabelToDays(
  label: string | null,
): number {
  if (!label) {
    return 0;
  }

  return DURATION_TO_DAYS[label] ?? 0;
}