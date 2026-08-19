import AsyncStorage from '@react-native-async-storage/async-storage';

import { usePersistedState } from '@/hooks/usePersistedState';

const ACTIVE_PLANNER_KEY = 'active-planner-id';

/**
 * "지금 보고 있는 플래너"의 id. 타임라인/노트/데이터 화면이 전부 이 값을 읽어서
 * 같은 플래너의 실데이터를 보여준다 (사이드바 라우트가 plannerId를 안 받기
 * 때문에 필요 — 여행 기록에서 카드를 고르거나 새 일정을 만들 때 여기에 저장됨).
 */
export function useActivePlannerId() {
  return usePersistedState<number | null>(ACTIVE_PLANNER_KEY, null);
}

/**
 * 훅의 세터는 AsyncStorage 쓰기가 비동기라서, 저장하자마자 다음 화면으로 이동하면
 * 그 화면의 새 훅 인스턴스가 아직 반영 안 된 값을 읽어올 수 있다(=방금 만든 플래너 대신
 * 예전 값/목업이 보이는 버그). 이동 직전에 반드시 저장이 끝났다고 보장하고 싶을 때 씀.
 */
export async function setActivePlannerIdImmediate(plannerId: number) {
  if (plannerId === undefined || plannerId === null) return; // 깨진 값("undefined" 문자열)으로 저장되는 것 방지
  await AsyncStorage.setItem(ACTIVE_PLANNER_KEY, JSON.stringify(plannerId));
}
