import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useCallback,
  useEffect,
  useState,
} from 'react';

export const ACTIVE_PLANNER_KEY =
  'active-planner-id';

/* =========================================================
 * Immediate getter
 * ======================================================= */

export async function getActivePlannerIdImmediate():
  Promise<number | null> {
  try {
    const raw =
      await AsyncStorage.getItem(
        ACTIVE_PLANNER_KEY,
      );

    if (!raw) {
      return null;
    }

    const parsed =
      Number(raw);

    if (
      Number.isNaN(parsed)
    ) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error(
      '활성 플래너 조회 실패:',
      error,
    );

    return null;
  }
}

/* =========================================================
 * Immediate setter
 * ======================================================= */

export async function setActivePlannerIdImmediate(
  plannerId:
    number | null,
) {
  try {
    if (
      plannerId === null
    ) {
      await AsyncStorage.removeItem(
        ACTIVE_PLANNER_KEY,
      );

      return;
    }

    await AsyncStorage.setItem(
      ACTIVE_PLANNER_KEY,
      String(plannerId),
    );
  } catch (error) {
    console.error(
      '활성 플래너 저장 실패:',
      error,
    );

    throw error;
  }
}

/* =========================================================
 * Hook
 * ======================================================= */

export function useActivePlannerId() {
  const [
    plannerId,
    setPlannerIdState,
  ] =
    useState<number | null>(
      null,
    );

  const [
    ready,
    setReady,
  ] =
    useState(false);

  /* -------------------------------------------------------
   * Initial hydration
   * ----------------------------------------------------- */

  useEffect(() => {
    let mounted =
      true;

    (
      async () => {
        try {
          const storedId =
            await getActivePlannerIdImmediate();

          if (
            mounted
          ) {
            setPlannerIdState(
              storedId,
            );
          }
        } finally {
          if (
            mounted
          ) {
            setReady(
              true,
            );
          }
        }
      }
    )();

    return () => {
      mounted =
        false;
    };
  }, []);

  /* -------------------------------------------------------
   * Setter
   * ----------------------------------------------------- */

  const setPlannerId =
    useCallback(
      async (
        nextPlannerId:
          number | null,
      ) => {
        await setActivePlannerIdImmediate(
          nextPlannerId,
        );

        setPlannerIdState(
          nextPlannerId,
        );
      },
      [],
    );

  return [
    plannerId,
    setPlannerId,
    ready,
  ] as const;
}