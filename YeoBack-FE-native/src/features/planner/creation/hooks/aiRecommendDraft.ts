import {
  usePersistedState,
} from '@/common/hooks/usePersistedState';


export type AiRecommendDraft = {
  place: string | null;

  /**
   * 예:
   * "당일 치기"
   * "1박 2일"
   * "2박 3일"
   */
  duration: string | null;

  companions: string | null;

  themes: string[];

  travelIntensity: string | null;

  /**
   * 원 단위 숫자 문자열
   *
   * 예:
   * "500000"
   * "1500000"
   *
   * null = 상관없음
   */
  budget: string | null;
};


export const DEFAULT_AI_RECOMMEND_DRAFT:
  AiRecommendDraft = {
    place:
      null,

    duration:
      null,

    companions:
      null,

    themes:
      [],

    travelIntensity:
      null,

    budget:
      null,
  };


const AI_RECOMMEND_DRAFT_KEY =
  'ai-recommend-draft';


/**
 * AI 추천 1~6단계에서 선택한 값을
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
    '당일 치기':
      1,

    '1박 2일':
      2,

    '2박 3일':
      3,

    '3박 4일':
      4,

    '4박 5일':
      5,

    '5박 6일':
      6,

    '일주 이상':
      7,

    '이주 이상':
      14,
  };


export function durationLabelToDays(
  label: string | null,
): number {
  if (
    !label
  ) {
    return 0;
  }

  return (
    DURATION_TO_DAYS[
      label
    ] ?? 0
  );
}