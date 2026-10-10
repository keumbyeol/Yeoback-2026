import { useRouter } from 'expo-router';

import {
  addDetail,
  getPlanner,
} from '@/api/planner';

import type { PlaceType } from '@/api/search';

import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';


type AddResult =
  | {
      ok: true;
      plannerId: number;
      plannerTitle: string;
      message: string;
    }
  | {
      ok: false;
      reason: 'no-planner' | 'error';
      message: string;
    };


/**
 * 검색 화면 카드의 "+ 플래너에 추가" 버튼용.
 *
 * - 현재 활성 플래너에 바로 추가
 * - 검색 화면에서 추가한 장소는 일단 1일차로 들어감
 * - 단, 항상 1일차의 맨 마지막 순서로 추가
 * - 성공 시 플래너 이름을 포함한 토스트 메시지 반환
 */
export function useAddToPlanner() {
  const router = useRouter();

  const [plannerId] =
    useActivePlannerId();


  return async (
    item: {
      type: PlaceType;
      id: number;
    },
  ): Promise<AddResult> => {

    if (!plannerId) {
      router.push('/trip-list');

      return {
        ok: false,
        reason: 'no-planner',
        message: '먼저 여행을 선택해주세요',
      };
    }


    try {
      /*
       * 플래너 이름 + 현재 일정 확인
       */
      const planner =
        await getPlanner(plannerId);


      /*
       * 1일차에 이미 들어있는 일정 중
       * 가장 큰 travelOrder를 찾는다.
       */
      const firstDayDetails =
        (planner.details ?? [])
          .filter(
            (detail) =>
              detail.dayNumber === 1,
          );


      const maxTravelOrder =
        firstDayDetails.reduce(
          (
            max,
            detail,
          ) =>
            Math.max(
              max,
              detail.travelOrder ?? 0,
            ),
          0,
        );


      const nextTravelOrder =
        maxTravelOrder + 1;


      /*
       * 1일차 맨 마지막으로 추가
       */
      await addDetail(
        plannerId,
        {
          placeType: item.type,
          placeId: item.id,

          dayNumber: 1,
          travelOrder: nextTravelOrder,
        },
      );


      const plannerTitle =
        planner.title?.trim()
          ? planner.title.trim()
          : '현재 플래너';


      return {
        ok: true,
        plannerId,
        plannerTitle,

        message:
          `${plannerTitle}에 추가했어요`,
      };

    } catch (error) {
      console.error(
        '플래너 일정 추가 실패:',
        error,
      );


      return {
        ok: false,
        reason: 'error',
        message: '플래너 추가에 실패했어요',
      };
    }
  };
}