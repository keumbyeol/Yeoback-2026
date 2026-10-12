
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

type Props = {
  onCompleted: () => void;
  onRetry: () => void;
};

function formatIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, '0');
  const day = String(
    date.getDate(),
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(
    result.getDate() + days,
  );
  return result;
}

export default function AiRecommendLoading({
  onCompleted,
  onRetry,
}: Props) {
  const [draft, , draftReady] =
    useAiRecommendDraft();

  const [error, setError] = useState('');
  const startedRef = useRef(false);

  const progressValue = useRef(
    new Animated.Value(0),
  ).current;

  const onCompletedRef = useRef(onCompleted);

  useEffect(() => {
    onCompletedRef.current = onCompleted;
  }, [onCompleted]);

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

  useEffect(() => {
    if (
      !draftReady ||
      startedRef.current
    ) {
      return;
    }

    const valid =
      Boolean(draft.place) &&
      Boolean(draft.duration) &&
      Boolean(draft.companions) &&
      Boolean(draft.travelIntensity) &&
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

    startedRef.current = true;

    let cancelled = false;

    const run = async () => {
      try {
        console.log(
          '✅ AI 추천 draft:',
          draft,
        );

        const days = durationLabelToDays(
          draft.duration,
        );

        if (days <= 0) {
          throw new Error(
            `올바르지 않은 기간: ${draft.duration}`,
          );
        }

        const request = {
          place: draft.place!,
          duration: days,
          companions: draft.companions!,
          themes: draft.themes,
          travelIntensity:
            draft.travelIntensity!,
          budget:
            draft.budget ?? '상관없음',
        };

        console.log(
          '📤 AI 요청 값:',
          request,
        );

        const response =
          await generateAiPlan(request);

        if (cancelled) {
          return;
        }

        if (
          response.status !== 'success' ||
          !response.recommendedDetails ||
          response.recommendedDetails.length === 0
        ) {
          throw new Error(
            response.message ??
              'AI 추천 일정이 비어 있습니다.',
          );
        }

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

        const today = new Date();

        const planner = await createPlanner({
          title: `${
            response.place || draft.place
          } 여행`,
          startDate: formatIsoDate(today),
          endDate: formatIsoDate(
            addDays(
              today,
              Math.max(0, days - 1),
            ),
          ),
          shared: false,
        });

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
          } catch (detailError) {
            console.error(
              '❌ AI detail 저장 실패:',
              item,
              detailError,
            );
          }
        }

        await setActivePlannerIdImmediate(
          planner.plannerId,
        );

        if (cancelled) {
          return;
        }

        await new Promise<void>(
          (resolve) =>
            setTimeout(resolve, 250),
        );

        if (!cancelled) {
          onCompletedRef.current();
        }
      } catch (requestError) {
        console.error(
          '❌ AI 일정 생성 실패:',
          requestError,
        );

        if (!cancelled) {
          setError(
            'AI가 일정을 만들지 못했어요. 다시 시도해 주세요.',
          );
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [
    draftReady,
    draft.place,
    draft.duration,
    draft.companions,
    draft.themes,
    draft.travelIntensity,
    draft.budget,
    progressValue,
  ]);

  const progressWidth =
    progressValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    });

  if (error) {
    return (
      <AiRecommendModal
        showStepper={false}
        footer={{ type: 'none' }}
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

  return (
    <AiRecommendModal
      showStepper={false}
      footer={{ type: 'none' }}
    >
      <View className="w-full items-center gap-10 py-8">
        <View className="h-16 w-16 items-center justify-center">
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />
        </View>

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
