import { useRouter } from 'expo-router';

import { addDetail } from '@/api/planner';
import type { PlaceType } from '@/api/search';

import { useActivePlannerId } from '@/hooks/useActivePlanner';

type AddResult = { ok: true } | { ok: false; reason: 'no-planner' | 'error' };

/** 검색 화면 카드의 "+ 플래너에 추가" 버튼용 — 지금 보고 있는 플래너에 실제로 일정을 추가함.
 * 선택된 플래너가 없으면 여행 기록으로 보내고 실패로 알려줌(호출한 쪽에서 토스트 등으로 안내). */
export function useAddToPlanner() {
  const router = useRouter();
  const [plannerId] = useActivePlannerId();

  return async (item: { type: PlaceType; id: number }): Promise<AddResult> => {
    if (!plannerId) {
      router.push('/trip-list');
      return { ok: false, reason: 'no-planner' };
    }
    try {
      await addDetail(plannerId, { placeType: item.type, placeId: item.id, dayNumber: 1, travelOrder: 1 });
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: 'error' };
    }
  };
}
