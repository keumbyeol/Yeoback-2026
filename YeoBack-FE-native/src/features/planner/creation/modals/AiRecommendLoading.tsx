import { useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  Text,
  View,
} from 'react-native';

import { generateAiPlan } from '@/api/aiPlan';

import {
  addDetail,
  createPlanner,
} from '@/api/planner';

import { AiRecommendModal } from '@/features/planner/creation/modals/AiRecommendLayout';

import { Colors } from '@/constants/theme';

import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

import {
  durationLabelToDays,
  useAiRecommendDraft,
} from '@/features/planner/creation/hooks/aiRecommendDraft';


// =========================================================
// Props
// =========================================================

type Props = {
  onCompleted: () => void;
  onRetry: () => void;

  // AI 추천 모달 닫기
  onClose?: () => void;
};


// =========================================================
// 날짜 관련 함수
// =========================================================

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, '0');

  const day = String(
    date.getDate(),
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


function addDays(
  date: Date,
  days: number,
): Date {
  const result = new Date(date);

  result.setDate(
    result.getDate() + days,
  );

  return result;
}


// =========================================================
// AI Recommend Loading
// =========================================================

export default function AiRecommendLoading({
  onCompleted,
  onRetry,
  onClose,
}: Props) {

  // -------------------------------------------------------
  // AI 추천 선택 데이터
  // -------------------------------------------------------

  const [
    draft,
    ,
    draftReady,
  ] = useAiRecommendDraft();


  // -------------------------------------------------------
  // State
  // -------------------------------------------------------

  const [error, setError] = useState('');

  const startedRef = useRef(false);

  const progressValue = useRef(
    new Animated.Value(0),
  ).current;


  // -------------------------------------------------------
  // Callback Ref
  // -------------------------------------------------------

  const onCompletedRef = useRef(onCompleted);

  useEffect(() => {
    onCompletedRef.current = onCompleted;
  }, [onCompleted]);


  // =======================================================
  // 진행률 애니메이션
  // =======================================================

  useEffect(() => {

    Animated.timing(progressValue, {
      toValue: 0.9,
      duration: 10000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    return () => {
      progressValue.stopAnimation();
    };

  }, [progressValue]);


  // =======================================================
  // AI 일정 생성 및 플래너 저장
  // =======================================================

  useEffect(() => {

    // Draft 로딩 전이거나 이미 실행한 경우
    if (
      !draftReady ||
      startedRef.current
    ) {
      return;
    }


    // -----------------------------------------------------
    // 1. 필수 입력값 검사
    //
    // 장소 / 기간 / 테마
    // -----------------------------------------------------

    const valid =
      Boolean(draft.place) &&
      Boolean(draft.duration) &&
      Array.isArray(draft.themes) &&
      draft.themes.length > 0;


    if (!valid) {

      console.error(
        '❌ AI 추천 draft 누락:',
        draft,
      );

      setError(
        '선택한 여행 정보가 누락되었습니다. 다시 선택해 주세요.',
      );

      return;
    }


    // -----------------------------------------------------
    // 2. 여행 기간 숫자 변환
    // -----------------------------------------------------

    const days = durationLabelToDays(
      draft.duration,
    );

    if (days <= 0) {

      console.error(
        '❌ 잘못된 여행 기간:',
        draft.duration,
      );

      setError(
        '올바르지 않은 여행 기간입니다. 다시 선택해 주세요.',
      );

      return;
    }


    // 중복 실행 방지
    startedRef.current = true;

    let cancelled = false;


    // -----------------------------------------------------
    // 3. AI 일정 생성 및 저장 실행
    // -----------------------------------------------------

    const run = async () => {

      try {

        setError('');

        console.log(
          '✅ AI 추천 draft:',
          draft,
        );


        // ===============================================
        // Spring Boot AI 요청
        //
        // place / duration / themes
        // ===============================================

        const request = {
          place: draft.place!,
          duration: days,
          themes: draft.themes,
        };


        console.log(
          '📤 AI 요청 값:',
          request,
        );


        // ===============================================
        // Python AI 일정 생성
        // ===============================================

        const response =
          await generateAiPlan(request);


        if (cancelled) {
          return;
        }


        // ===============================================
        // AI 응답 검증
        // ===============================================

        if (
          response.status !== 'success' ||
          !Array.isArray(
            response.recommendedDetails,
          ) ||
          response.recommendedDetails.length === 0
        ) {

          throw new Error(
            response.message ||
              'AI 추천 일정이 비어 있습니다.',
          );
        }


        console.log(
          '✅ AI 일정 생성 성공:',
          response.recommendedDetails.length,
          '개',
        );


        // ===============================================
        // 진행률 100%
        // ===============================================

        await new Promise<void>((resolve) => {

          Animated.timing(progressValue, {
            toValue: 1,
            duration: 350,
            easing: Easing.out(Easing.quad),
            useNativeDriver: false,
          }).start(() => resolve());

        });


        if (cancelled) {
          return;
        }


        // ===============================================
        // 플래너 생성
        // ===============================================

        const today = new Date();

        const planner =
          await createPlanner({
            title: `${
              response.place || draft.place
            } 여행`,

            startDate:
              formatIsoDate(today),

            endDate:
              formatIsoDate(
                addDays(
                  today,
                  Math.max(0, days - 1),
                ),
              ),

            shared: false,

            // 선택한 테마 저장
            themes: draft.themes,
          });


        console.log(
          '✅ 플래너 생성 성공:',
          planner.plannerId,
        );


        // ===============================================
        // AI 추천 일정 저장
        // ===============================================

        let savedCount = 0;

        let failedCount = 0;


        for (
          const item of
          response.recommendedDetails
        ) {

          try {

            await addDetail(
              planner.plannerId,
              {
                placeType:
                  item.placeType,

                placeId:
                  item.placeId,

                dayNumber:
                  item.dayNumber,

                travelOrder:
                  item.travelOrder,

                duration:
                  item.duration ??
                  undefined,

                price:
                  item.price ??
                  undefined,

                currency:
                  item.currency ??
                  '₩',

                memo:
                  item.memo ??
                  undefined,
              },
            );


            savedCount++;

          } catch (detailError) {

            failedCount++;

            console.error(
              '❌ AI detail 저장 실패:',
              item,
              detailError,
            );
          }
        }


        console.log(
          '📋 AI 일정 저장 결과:',
          {
            plannerId:
              planner.plannerId,

            total:
              response.recommendedDetails.length,

            saved:
              savedCount,

            failed:
              failedCount,
          },
        );


        // ===============================================
        // 저장 결과 확인
        // ===============================================

        if (savedCount === 0) {

          throw new Error(
            'AI 추천 일정 저장에 모두 실패했습니다.',
          );
        }


        if (failedCount > 0) {

          console.warn(
            `⚠️ AI 추천 일정 ${failedCount}개 저장 실패`,
          );
        }


        // ===============================================
        // 활성 플래너 설정
        // ===============================================

        await setActivePlannerIdImmediate(
          planner.plannerId,
        );


        if (cancelled) {
          return;
        }


        // ===============================================
        // 화면 전환
        // ===============================================

        await new Promise<void>(
          (resolve) =>
            setTimeout(resolve, 250),
        );


        if (!cancelled) {
          onCompletedRef.current();
        }

      } catch (requestError) {

        console.error(
          '❌ AI 일정 생성 또는 저장 실패:',
          requestError,
        );


        if (!cancelled) {

          setError(
            requestError instanceof Error
              ? requestError.message
              : 'AI가 일정을 만들지 못했습니다. 다시 시도해 주세요.',
          );
        }
      }
    };


    void run();


    // -----------------------------------------------------
    // Cleanup
    // -----------------------------------------------------

    return () => {
      cancelled = true;
    };

  }, [
    draftReady,
    draft.place,
    draft.duration,
    draft.themes,
    progressValue,
  ]);


  // =======================================================
  // 진행률 계산
  // =======================================================

  const progressWidth =
    progressValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    });


  // =======================================================
  // 오류 화면
  // =======================================================

  if (error) {

    return (

      <AiRecommendModal
        showStepper={false}
        footer={{
          type: 'none',
        }}
        onClose={onClose}
      >

        <View className="w-full items-center gap-8 py-8">

          <Text
            className="text-center font-pretendard-medium text-[15px]"
            style={{
              color: Colors.primary,
            }}
          >
            {error}
          </Text>


          <Pressable
            className="h-10 w-[150px] items-center justify-center rounded-lg active:opacity-75"
            style={{
              backgroundColor:
                Colors.primary,
            }}
            onPress={onRetry}
          >

            <Text
              className="font-pretendard-semibold text-[14px]"
              style={{
                color: Colors.white,
              }}
            >
              다시 선택하기
            </Text>

          </Pressable>

        </View>

      </AiRecommendModal>
    );
  }


  // =======================================================
  // 로딩 화면
  // =======================================================

  return (

    <AiRecommendModal
      showStepper={false}
      footer={{
        type: 'none',
      }}
      onClose={onClose}
    >

      <View className="w-full items-center gap-10 py-8">

        {/* 로딩 아이콘 */}

        <View className="h-16 w-16 items-center justify-center">

          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />

        </View>


        {/* 진행률 바 */}

        <View
          className="w-full max-w-[443px] overflow-hidden rounded-full"
          style={{
            height: 12,
            backgroundColor:
              Colors.placeholder,
          }}
        >

          <Animated.View
            className="h-3 rounded-full"
            style={{
              width: progressWidth,
              backgroundColor:
                Colors.primary,
            }}
          />

        </View>


        {/* 안내 문구 */}

        <Text
          className="text-center font-pretendard-medium text-[15px]"
          style={{
            color: Colors.primary,
          }}
        >
          여백을 여행으로 채우는 중입니다.
        </Text>

      </View>

    </AiRecommendModal>
  );
}