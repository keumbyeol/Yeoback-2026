import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';


export const ACTIVE_PLANNER_KEY =
  'active-planner-id';


/**
 * 현재 앱 안에서 활성 플래너 변경을
 * 즉시 공유하기 위한 간단한 listener.
 *
 * AsyncStorage는 값 저장만 해주고
 * 다른 useState까지 자동으로 갱신해주지는 않기 때문에
 * 이 listener가 필요하다.
 */
type PlannerListener = (
  plannerId: number | null,
) => void;


const listeners =
  new Set<PlannerListener>();


function notifyActivePlannerChanged(
  plannerId: number | null,
) {

  listeners.forEach(
    listener => {

      listener(
        plannerId,
      );
    },
  );
}


function subscribeActivePlanner(
  listener: PlannerListener,
) {

  listeners.add(
    listener,
  );


  return () => {

    listeners.delete(
      listener,
    );
  };
}


/* =========================================================
 * 즉시 현재 active planner ID 읽기
 * ======================================================= */

export async function getActivePlannerIdImmediate():
  Promise<number | null> {

  try {

    const value =
      await AsyncStorage.getItem(
        ACTIVE_PLANNER_KEY,
      );


    if (
      value === null
    ) {

      return null;
    }


    const parsed =
      Number(
        value,
      );


    if (
      Number.isNaN(
        parsed,
      )
    ) {

      return null;
    }


    return parsed;

  } catch (
    error
  ) {

    console.warn(
      'active planner 조회 실패:',
      error,
    );


    return null;
  }
}


/* =========================================================
 * 즉시 active planner ID 저장
 *
 * 중요:
 * 저장 후 모든 useActivePlannerId()에 바로 알림.
 * ======================================================= */

export async function setActivePlannerIdImmediate(
  plannerId: number | null,
) {

  try {

    if (
      plannerId === null
    ) {

      await AsyncStorage.removeItem(
        ACTIVE_PLANNER_KEY,
      );

    } else {

      await AsyncStorage.setItem(
        ACTIVE_PLANNER_KEY,
        String(
          plannerId,
        ),
      );
    }


    /**
     * 핵심 부분
     *
     * 현재 화면에 살아있는
     * Timeline / Note / Data의 hook까지
     * 즉시 plannerId를 변경시킨다.
     */
    notifyActivePlannerChanged(
      plannerId,
    );

  } catch (
    error
  ) {

    console.warn(
      'active planner 저장 실패:',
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
    useState(
      false,
    );


  /* =======================================================
   * 최초 로드
   * ===================================================== */

  useEffect(
    () => {

      let mounted =
        true;


      const load =
        async () => {

          const savedPlannerId =
            await getActivePlannerIdImmediate();


          if (
            !mounted
          ) {

            return;
          }


          setPlannerIdState(
            savedPlannerId,
          );


          setReady(
            true,
          );
        };


      void load();


      return () => {

        mounted =
          false;
      };
    },
    [],
  );


  /* =======================================================
   * 다른 화면 / TripSwitcher에서 변경된 값을
   * 현재 hook에 즉시 반영
   * ===================================================== */

  useEffect(
    () => {

      const unsubscribe =
        subscribeActivePlanner(
          nextPlannerId => {

            setPlannerIdState(
              nextPlannerId,
            );


            setReady(
              true,
            );
          },
        );


      return unsubscribe;
    },
    [],
  );


  /* =======================================================
   * Hook을 통한 변경
   * ===================================================== */

  const setPlannerId =
    useCallback(
      async (
        nextPlannerId:
          number | null,
      ) => {

        await setActivePlannerIdImmediate(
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