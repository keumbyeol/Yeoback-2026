import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const ACTIVE_PLANNER_KEY = 'active-planner-id';

type Listener = (plannerId: number | null) => void;

type ActivePlannerStore = {
  currentPlannerId: number | null;
  hydrated: boolean;
  hydrationPromise: Promise<void> | null;
  listeners: Set<Listener>;
};

const globalStore = globalThis as typeof globalThis & {
  __activePlannerStore?: ActivePlannerStore;
};

const store: ActivePlannerStore =
  globalStore.__activePlannerStore ?? {
    currentPlannerId: null,
    hydrated: false,
    hydrationPromise: null,
    listeners: new Set<Listener>(),
  };

globalStore.__activePlannerStore = store;

function notify(plannerId: number | null) {
  store.currentPlannerId = plannerId;

  console.log('[activePlanner] notify:', plannerId);

  store.listeners.forEach((listener) => {
    listener(plannerId);
  });
}

async function hydrateActivePlanner() {
  if (store.hydrated) return;
  if (store.hydrationPromise) return store.hydrationPromise;

  store.hydrationPromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(ACTIVE_PLANNER_KEY);

      console.log('[activePlanner] storage hydrate:', raw);

      if (raw === null) {
        store.currentPlannerId = null;
      } else {
        const parsed = JSON.parse(raw);

        store.currentPlannerId =
          typeof parsed === 'number' && Number.isFinite(parsed)
            ? parsed
            : null;
      }
    } catch (error) {
      console.error('[activePlanner] hydrate error:', error);
      store.currentPlannerId = null;
    } finally {
      store.hydrated = true;
      store.hydrationPromise = null;
      notify(store.currentPlannerId);
    }
  })();

  return store.hydrationPromise;
}

/**
 * 현재 보고 있는 플래너 ID.
 *
 * globalThis에 store를 보관해서 Expo Web의 Fast Refresh/HMR 상황에서도
 * TripSwitcher와 Timeline이 서로 다른 store 인스턴스를 잡지 않도록 한다.
 */
export function useActivePlannerId() {
  const [plannerId, setPlannerId] = useState<number | null>(
    store.currentPlannerId,
  );
  const [ready, setReady] = useState(store.hydrated);

  useEffect(() => {
    let mounted = true;

    const listener: Listener = (nextPlannerId) => {
      if (!mounted) return;

      console.log('[useActivePlannerId] planner 변경:', nextPlannerId);
      setPlannerId(nextPlannerId);
    };

    store.listeners.add(listener);

    void hydrateActivePlanner().then(() => {
      if (!mounted) return;

      setPlannerId(store.currentPlannerId);
      setReady(true);
    });

    return () => {
      mounted = false;
      store.listeners.delete(listener);
    };
  }, []);

  const setActivePlannerId = async (nextPlannerId: number | null) => {
    await hydrateActivePlanner();

    if (nextPlannerId === null) {
      await AsyncStorage.removeItem(ACTIVE_PLANNER_KEY);
      notify(null);
      return;
    }

    if (!Number.isFinite(nextPlannerId)) return;

    await AsyncStorage.setItem(
      ACTIVE_PLANNER_KEY,
      JSON.stringify(nextPlannerId),
    );

    notify(nextPlannerId);
  };

  return [plannerId, setActivePlannerId, ready] as const;
}

/**
 * TripSwitcher처럼 훅 바깥에서 active planner를 변경할 때 사용.
 */
export async function setActivePlannerIdImmediate(plannerId: number) {
  if (!Number.isFinite(plannerId)) return;

  await hydrateActivePlanner();

  await AsyncStorage.setItem(
    ACTIVE_PLANNER_KEY,
    JSON.stringify(plannerId),
  );

  console.log('[activePlanner] 새 planner 저장:', plannerId);
  notify(plannerId);
}
