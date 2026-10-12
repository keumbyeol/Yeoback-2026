import '../../global.css';
import {
  Slot,
  usePathname,
} from 'expo-router';

import {
  useEffect,
  useRef,
} from 'react';

import {
  useActivePlannerId,
} from '@/features/planner/hooks/useActivePlanner';

import {
  joinPlannerPresence,
  leavePlannerPresence,
} from '@/services/websocket';

import PlannerCursorOverlay
  from '@/features/planner/collaboration/components/PlannerCursorOverlay';


// =============================================================================
// Presence를 유지할 플래너 화면
//
// Timeline / Note / Data는 하나의 플래너 협업 공간으로 취급한다.
//
// Timeline -> Note -> Data 이동에서는
// WebSocket LEAVE / JOIN을 다시 하지 않는다.
// =============================================================================

const PRESENCE_ROUTES =
  new Set([
    '/planner/schedule/timeline',
    '/planner/schedule/note',
    '/planner/schedule/data',
  ]);


export default function PlannerLayout() {

  const pathname =
    usePathname();


  const [
    plannerId,
    ,
    plannerIdReady,
  ] =
    useActivePlannerId();


  /*
   * 현재 이 layout이 JOIN해 둔 plannerId.
   *
   * pathname이 timeline -> note -> data로 바뀌더라도
   * 같은 plannerId라면 다시 JOIN하지 않는다.
   */
  const joinedPlannerIdRef =
    useRef<number | null>(
      null,
    );


  const isPresenceRoute =
    PRESENCE_ROUTES.has(
      pathname,
    );


  // ===========================================================================
  // Planner Presence 관리
  // ===========================================================================

  useEffect(
    () => {

      // -----------------------------------------------------------------------
      // AsyncStorage에서 active planner를 아직 읽는 중
      // -----------------------------------------------------------------------

      if (
        !plannerIdReady
      ) {

        return;
      }


      const joinedPlannerId =
        joinedPlannerIdRef.current;


      // -----------------------------------------------------------------------
      // Timeline / Note / Data가 아닌 planner 화면
      // -----------------------------------------------------------------------

      if (
        !isPresenceRoute
      ) {

        if (
          joinedPlannerId !==
          null
        ) {

          console.log(
            '[PlannerLayout] Presence LEAVE:',
            joinedPlannerId,
          );


          leavePlannerPresence(
            joinedPlannerId,
          );


          joinedPlannerIdRef.current =
            null;
        }


        return;
      }


      // -----------------------------------------------------------------------
      // 협업 화면인데 활성 planner가 없음
      // -----------------------------------------------------------------------

      if (
        !plannerId
      ) {

        if (
          joinedPlannerId !==
          null
        ) {

          console.log(
            '[PlannerLayout] 활성 플래너 없음 -> Presence LEAVE:',
            joinedPlannerId,
          );


          leavePlannerPresence(
            joinedPlannerId,
          );


          joinedPlannerIdRef.current =
            null;
        }


        return;
      }


      // -----------------------------------------------------------------------
      // 이미 같은 planner에 JOIN되어 있음
      //
      // Timeline -> Note -> Data 이동
      // -----------------------------------------------------------------------

      if (
        joinedPlannerId ===
        plannerId
      ) {

        return;
      }


      // -----------------------------------------------------------------------
      // 다른 planner로 전환
      // -----------------------------------------------------------------------

      if (
        joinedPlannerId !==
        null
      ) {

        console.log(
          '[PlannerLayout] Planner 변경 -> 기존 Presence LEAVE:',
          joinedPlannerId,
        );


        leavePlannerPresence(
          joinedPlannerId,
        );
      }


      // -----------------------------------------------------------------------
      // 새 planner JOIN
      // -----------------------------------------------------------------------

      console.log(
        '[PlannerLayout] Presence JOIN:',
        plannerId,
      );


      joinPlannerPresence(
        plannerId,
      );


      joinedPlannerIdRef.current =
        plannerId;

    },
    [
      plannerId,
      plannerIdReady,
      isPresenceRoute,
    ],
  );


  // ===========================================================================
  // planner layout 자체가 사라질 때 정리
  // ===========================================================================

  useEffect(
    () => {

      return () => {

        const joinedPlannerId =
          joinedPlannerIdRef.current;


        if (
          joinedPlannerId ===
          null
        ) {

          return;
        }


        console.log(
          '[PlannerLayout] Layout 종료 -> Presence LEAVE:',
          joinedPlannerId,
        );


        leavePlannerPresence(
          joinedPlannerId,
        );


        joinedPlannerIdRef.current =
          null;
      };

    },
    [],
  );


  // ===========================================================================
  // planner 하위 route + 실시간 cursor
  // ===========================================================================

  return (
    <>
      <Slot />

      {(
        plannerIdReady &&
        isPresenceRoute &&
        plannerId
      ) ? (
        <PlannerCursorOverlay
          plannerId={
            plannerId
          }
        />
      ) : null}
    </>
  );
}
