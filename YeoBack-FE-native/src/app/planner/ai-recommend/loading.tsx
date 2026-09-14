import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  useRouter,
} from 'expo-router';

import {
  generateAiPlan,
} from '@/api/aiPlan';

import {
  addDetail,
  createPlanner,
} from '@/api/planner';

import {
  AiRecommendModal,
} from '@/components/planner/AiRecommendModal';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  setActivePlannerIdImmediate,
} from '@/hooks/useActivePlanner';

import {
  durationLabelToDays,
  useAiRecommendDraft,
} from '@/lib/planner/aiRecommendDraft';


const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,

  ...(width !== undefined
    ? { width }
    : {}),

  ...(height !== undefined
    ? { height }
    : {}),
});


// =========================================================
// Loading UI
// =========================================================

const BAR_X = 100;
const BAR_Y = 310;
const BAR_W = 443;
const BAR_H = 12;


// =========================================================
// Date helpers
// =========================================================

function formatIsoDate(
  date: Date,
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(
      2,
      '0',
    );

  const day =
    String(
      date.getDate(),
    ).padStart(
      2,
      '0',
    );

  return `${year}-${month}-${day}`;
}


function addDays(
  date: Date,
  days: number,
) {
  const result =
    new Date(date);

  result.setDate(
    result.getDate() + days,
  );

  return result;
}


// =========================================================
// Loading
// =========================================================

export default function AiRecommendLoading() {
  const router =
    useRouter();


  const [
    draft,
    ,
    draftReady,
  ] =
    useAiRecommendDraft();


  const [
    error,
    setError,
  ] =
    useState('');


  // =======================================================
  // 중복 실행 방지
  // =======================================================

  const startedRef =
    useRef(false);


  // =======================================================
  // Progress bar animation
  // =======================================================

  const progressValue =
    useRef(
      new Animated.Value(0),
    ).current;


  // =======================================================
  // Progress bar
  //
  // 실제 서버 진행률은 알 수 없으므로
  // 90%까지 천천히 이동하고,
  // AI 작업이 끝나면 100%로 채운다.
  // =======================================================

  useEffect(() => {
    Animated.timing(
      progressValue,
      {
        toValue: 0.9,

        duration: 10000,

        easing:
          Easing.out(
            Easing.cubic,
          ),

        useNativeDriver:
          false,
      },
    ).start();
  }, [
    progressValue,
  ]);


  // =======================================================
  // AI 생성
  // =======================================================

  useEffect(() => {
    // AsyncStorage 복구 전
    if (
      !draftReady
    ) {
      return;
    }


    // 중복 API 호출 방지
    if (
      startedRef.current
    ) {
      return;
    }


    // =====================================================
    // 필수값 검사
    // =====================================================

    const valid =
      Boolean(
        draft.place,
      ) &&
      Boolean(
        draft.duration,
      ) &&
      Boolean(
        draft.companions,
      ) &&
      Boolean(
        draft.travelIntensity,
      ) &&
      draft.themes.length > 0;


    if (
      !valid
    ) {
      console.error(
        '❌ AI 추천 draft 누락:',
        draft,
      );

      setError(
        '선택한 여행 정보가 누락되었습니다. 다시 선택해 주세요.',
      );

      return;
    }


    startedRef.current =
      true;


    let cancelled =
      false;


    const run =
      async () => {
        try {
          console.log(
            '✅ AI 추천 draft:',
            draft,
          );


          // ===============================================
          // 여행 일수
          // ===============================================

          const days =
            durationLabelToDays(
              draft.duration,
            );


          if (
            days <= 0
          ) {
            throw new Error(
              `올바르지 않은 기간: ${draft.duration}`,
            );
          }


          const request = {
            place:
              draft.place!,

            duration:
              days,

            companions:
              draft.companions!,

            themes:
              draft.themes,

            travelIntensity:
              draft.travelIntensity!,

            budget:
              draft.budget ??
              '상관없음',
          };


          console.log(
            '📤 AI 요청 값:',
            request,
          );


          // ===============================================
          // AI 요청
          // ===============================================

          const response =
            await generateAiPlan(
              request,
            );


          if (
            cancelled
          ) {
            return;
          }


          if (
            response.status !==
              'success' ||
            !response.recommendedDetails ||
            response.recommendedDetails
              .length === 0
          ) {
            throw new Error(
              response.message ??
                'AI 추천 일정이 비어 있습니다.',
            );
          }


          // ===============================================
          // Progress 100%
          // ===============================================

          await new Promise<void>(
            (resolve) => {
              Animated.timing(
                progressValue,
                {
                  toValue: 1,

                  duration: 350,

                  easing:
                    Easing.out(
                      Easing.quad,
                    ),

                  useNativeDriver:
                    false,
                },
              ).start(
                () =>
                  resolve(),
              );
            },
          );


          // ===============================================
          // Planner 날짜
          // ===============================================

          const today =
            new Date();


          const startDate =
            formatIsoDate(
              today,
            );


          const endDate =
            formatIsoDate(
              addDays(
                today,
                Math.max(
                  0,
                  days - 1,
                ),
              ),
            );


          // ===============================================
          // Planner 생성
          // ===============================================

          const planner =
            await createPlanner({
              title:
                `${
                  response.place ||
                  draft.place
                } 여행`,

              startDate,

              endDate,

              shared:
                false,
            });


          // ===============================================
          // Detail 저장
          // ===============================================

          for (
            const item
            of response.recommendedDetails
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
            } catch (
              detailError
            ) {
              console.error(
                '❌ AI detail 저장 실패:',
                item,
                detailError,
              );
            }
          }


          // ===============================================
          // Active planner
          // ===============================================

          await setActivePlannerIdImmediate(
            planner.plannerId,
          );


          if (
            cancelled
          ) {
            return;
          }


          // 100% 상태를 아주 잠깐 보여주고 이동
          await new Promise(
            (resolve) =>
              setTimeout(
                resolve,
                250,
              ),
          );


          router.replace(
            '/planner/timeline',
          );
        } catch (
          requestError
        ) {
          console.error(
            '❌ AI 일정 생성 실패:',
            requestError,
          );


          if (
            !cancelled
          ) {
            setError(
              'AI가 일정을 만들지 못했어요. 다시 시도해 주세요.',
            );
          }
        }
      };


    run();


    return () => {
      cancelled =
        true;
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
    router,
  ]);


  // =======================================================
  // Progress width
  // =======================================================

  const progressWidth =
    progressValue.interpolate({
      inputRange: [
        0,
        1,
      ],

      outputRange: [
        0,
        BAR_W,
      ],
    });


  // =======================================================
  // Error
  // =======================================================

  if (
    error
  ) {
    return (
      <AiRecommendModal
        showStepper={
          false
        }
        footer={{
          type:
            'none',
        }}
      >
        <Text
          style={[
            abs(
              70,
              230,
              503,
              48,
            ),
            styles.caption,
          ]}
        >
          {error}
        </Text>


        <Pressable
          style={[
            abs(
              246,
              310,
              150,
              40,
            ),
            styles.retryButton,
          ]}
          onPress={() =>
            router.replace(
              '/planner/ai-recommend/plan',
            )
          }
        >
          <Text
            style={
              styles.retryButtonText
            }
          >
            다시 선택하기
          </Text>
        </Pressable>
      </AiRecommendModal>
    );
  }


  // =======================================================
  // Loading UI
  // =======================================================

  return (
    <AiRecommendModal
      showStepper={
        false
      }
      footer={{
        type:
          'none',
      }}
    >

      {/* 기본 원형 로딩 */}

      <View
        style={[
          abs(
            289,
            190,
            64,
            64,
          ),
          styles.spinnerWrap,
        ]}
      >
        <ActivityIndicator
          size="large"
          color={
            Colors.primary
          }
        />
      </View>


      {/* Progress bar */}

      <View
        style={[
          abs(
            BAR_X,
            BAR_Y,
            BAR_W,
            BAR_H,
          ),
          styles.barTrack,
        ]}
      >
        <Animated.View
          style={[
            styles.barFill,
            {
              width:
                progressWidth,
            },
          ]}
        />
      </View>


      <Text
        style={[
          abs(
            0,
            BAR_Y + 34,
            643,
            24,
          ),
          styles.caption,
        ]}
      >
        여백을 여행으로 채우는 중입니다.
      </Text>

    </AiRecommendModal>
  );
}


// =========================================================
// Styles
// =========================================================

const styles =
  StyleSheet.create({
    spinnerWrap: {
      alignItems:
        'center',

      justifyContent:
        'center',
    },


    barTrack: {
      backgroundColor:
        Colors.placeholder,

      borderRadius:
        999,

      overflow:
        'hidden',
    },


    barFill: {
      height:
        BAR_H,

      backgroundColor:
        Colors.primary,

      borderRadius:
        999,
    },


    caption: {
      fontFamily:
        FontFamily.medium,

      fontSize:
        15,

      color:
        Colors.primary,

      textAlign:
        'center',
    },


    retryButton: {
      backgroundColor:
        Colors.primary,

      borderRadius:
        8,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    retryButtonText: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        14,

      color:
        Colors.white,
    },
  });