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
} from '@/hooks/useActivePlanner';

import {
  joinPlannerPresence,
  leavePlannerPresence,
} from '@/services/websocket';


// =============================================================================
// Presence를 유지할 플래너 화면
//
// 이 세 화면은 같은 "플래너 협업 공간"으로 취급한다.
//
// Timeline -> Note -> Data 이동에서는
// LEAVE / JOIN이 발생하지 않아야 한다.
// =============================================================================

const PRESENCE_ROUTES = new Set([
  '/planner/timeline',
  '/planner/note',
  '/planner/data',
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
      //
      // 예:
      // /planner/new
      // /planner/self-plan
      // /planner/load
      // /planner/setting
      //
      // 기존 JOIN이 있다면 해당 planner에서 LEAVE.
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
      // Timeline -> Note -> Data 이동이 여기에 해당한다.
      // 아무 작업도 하지 않는다.
      // -----------------------------------------------------------------------

      if (
        joinedPlannerId ===
        plannerId
      ) {

        return;
      }


      // -----------------------------------------------------------------------
      // 다른 planner로 전환
      //
      // 기존 planner LEAVE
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
  //
  // 예:
  // /planner/timeline
  //       ↓
  // /main
  //
  // 이 경우 현재 planner에서 LEAVE한다.
  //
  // pathname 변경마다 cleanup되면 안 되므로
  // 별도의 [] effect로 둔다.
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
  // planner 하위 route 표시
  // ===========================================================================

  return (
    <Slot />
  );
}