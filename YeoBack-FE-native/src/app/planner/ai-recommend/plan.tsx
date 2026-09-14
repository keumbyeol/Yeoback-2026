import {
  Fragment,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  useRouter,
} from 'expo-router';

import {
  getAiRegions,
} from '@/api/aiPlan';

import {
  AiRecommendModal,
} from '@/components/planner/AiRecommendModal';

import {
  OptionButton,
} from '@/components/planner/OptionButton';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  useAiRecommendDraft,
} from '@/lib/planner/aiRecommendDraft';


// =========================================================
// Helper
// =========================================================

const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position:
    'absolute' as const,

  left,
  top,

  ...(width !== undefined
    ? {
        width,
      }
    : {}),

  ...(height !== undefined
    ? {
        height,
      }
    : {}),
});


// =========================================================
// Step
// =========================================================

type Step =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6;


// =========================================================
// 공통 2열
// =========================================================

const TWO_COL_X = [
  50,
  334,
];

const TWO_COL_W =
  260;

const TWO_COL_ROW_H =
  38;

const TWO_COL_ROW_GAP =
  14;

const TWO_COL_START_Y =
  190;


// =========================================================
// Step 2 — 기간
// =========================================================

const DURATION_ROWS:
  [string, string][] = [
    [
      '당일 치기',
      '1박 2일',
    ],

    [
      '2박 3일',
      '3박 4일',
    ],

    [
      '4박 5일',
      '5박 6일',
    ],

    [
      '일주 이상',
      '이주 이상',
    ],
  ];


// =========================================================
// Step 3 — 동행
// =========================================================

const COMPANION_ROWS: {
  label:
    string;

  sublabel?:
    string;
}[][] = [
  [
    {
      label:
        '혼자',
    },

    {
      label:
        '친구',
    },
  ],

  [
    {
      label:
        '가족',
    },

    {
      label:
        '부모님과',
    },
  ],

  [
    {
      label:
        '아이와',

      sublabel:
        '(초등생 이하)',
    },

    {
      label:
        '연인',
    },
  ],

  [
    {
      label:
        '동료/선후배',
    },

    {
      label:
        '반려 동물',
    },
  ],
];


// =========================================================
// Step 4 — 테마
// =========================================================

const THEME_ROWS:
  [string, string][] = [
    [
      '자연',
      '맛집',
    ],

    [
      '쇼핑',
      '역사/문화',
    ],

    [
      '액티비티',
      '힐링',
    ],

    [
      '야경',
      '카페',
    ],
  ];


// =========================================================
// Step 5 — 강도
// =========================================================

const INTENSITY_ITEMS = [
  {
    label:
      '휴식',

    sublabel:
      '숙소, 휴양 중심',
  },

  {
    label:
      '산책',

    sublabel:
      '카페, 동네 중심',
  },

  {
    label:
      '보통',

    sublabel:
      '관광과 힐링의 조화',

    badge:
      'Best!!',
  },

  {
    label:
      '관광',

    sublabel:
      '주요 명소 위주',
  },

  {
    label:
      '정복',

    sublabel:
      '아침부터 밤까지 알차게',
  },
];


const INTENSITY_ROW_X =
  90;

const INTENSITY_ROW_W =
  463;

const INTENSITY_ROW_H =
  34;

const INTENSITY_ROW_GAP =
  12;

const INTENSITY_START_Y =
  216;


// =========================================================
// Step 6 — 예산
// =========================================================

const TRACK_X =
  70;

const TRACK_W =
  503;

const TRACK_Y =
  250;


const BUDGET_TICKS = [
  {
    fraction:
      0,

    amount:
      500000,
  },

  {
    fraction:
      1 / 3,

    amount:
      1500000,
  },

  {
    fraction:
      2 / 3,

    amount:
      2500000,
  },

  {
    fraction:
      1,

    amount:
      5000000,
  },
];


const formatWon = (
  value: number,
) =>
  `₩ ${value.toLocaleString(
    'ko-KR',
  )}`;


// =========================================================
// Component
// =========================================================

export default function AiRecommendPlan() {
  const router =
    useRouter();


  const [
    draft,
    setDraft,
    draftReady,
  ] =
    useAiRecommendDraft();


  const [
    step,
    setStep,
  ] =
    useState<Step>(
      1,
    );


  const [
    regions,
    setRegions,
  ] =
    useState<string[]>(
      [],
    );


  const [
    regionLoading,
    setRegionLoading,
  ] =
    useState(
      true,
    );


  const [
    regionError,
    setRegionError,
  ] =
    useState(
      '',
    );


  // =======================================================
  // 지역 API
  // =======================================================

  useEffect(() => {
    let cancelled =
      false;


    const load =
      async () => {
        try {
          setRegionLoading(
            true,
          );

          setRegionError(
            '',
          );


          const result =
            await getAiRegions();


          if (
            cancelled
          ) {
            return;
          }


          setRegions(
            result,
          );
        } catch (
          error
        ) {
          console.error(
            'AI 지역 목록 조회 실패:',
            error,
          );


          if (
            !cancelled
          ) {
            setRegionError(
              '여행 가능 지역을 불러오지 못했습니다.',
            );
          }
        } finally {
          if (
            !cancelled
          ) {
            setRegionLoading(
              false,
            );
          }
        }
      };


    load();


    return () => {
      cancelled =
        true;
    };
  }, []);


  // =======================================================
  // 다음 Step
  // =======================================================

  const goNext =
    () => {
      if (
        step < 6
      ) {
        setStep(
          (current) =>
            (
              current +
              1
            ) as Step,
        );
      }
    };


  // =======================================================
  // 이전 Step
  // =======================================================

  const goBack =
    () => {
      if (
        step > 1
      ) {
        setStep(
          (current) =>
            (
              current -
              1
            ) as Step,
        );

        return;
      }


      router.back();
    };


  // =======================================================
  // 다음 버튼 활성 여부
  // =======================================================

  const canGoNext =
    useMemo(
      () => {
        switch (
          step
        ) {
          case 1:
            return Boolean(
              draft.place,
            );

          case 2:
            return Boolean(
              draft.duration,
            );

          case 3:
            return Boolean(
              draft.companions,
            );

          case 4:
            return (
              draft.themes.length >
              0
            );

          case 5:
            return Boolean(
              draft.travelIntensity,
            );

          case 6:
            return true;

          default:
            return false;
        }
      },
      [
        step,
        draft.place,
        draft.duration,
        draft.companions,
        draft.themes,
        draft.travelIntensity,
      ],
    );


  // =======================================================
  // 아직 AsyncStorage 복구 중
  // =======================================================

  if (
    !draftReady
  ) {
    return (
      <AiRecommendModal
        currentStep={1}
        footer={{
          type:
            'none',
        }}
      >
        <Text
          style={[
            abs(
              0,
              250,
              643,
              30,
            ),

            styles.centerMessage,
          ]}
        >
          AI 추천 정보를 준비하는 중...
        </Text>
      </AiRecommendModal>
    );
  }


  // =======================================================
  // Step 1 지역
  // =======================================================

  const renderRegionStep =
    () => {
      if (
        regionLoading
      ) {
        return (
          <Text
            style={[
              abs(
                70,
                220,
                503,
                30,
              ),

              styles.centerMessage,
            ]}
          >
            여행 가능 지역을 불러오는 중...
          </Text>
        );
      }


      if (
        regionError
      ) {
        return (
          <Text
            style={[
              abs(
                70,
                220,
                503,
                30,
              ),

              styles.errorMessage,
            ]}
          >
            {regionError}
          </Text>
        );
      }


      const rows:
        string[][] = [];


      for (
        let i = 0;
        i <
        regions.length;
        i += 2
      ) {
        rows.push(
          regions.slice(
            i,
            i + 2,
          ),
        );
      }


      return (
        <>
          <Text
            style={[
              abs(
                50,
                160,
                544,
                20,
              ),

              styles.sectionTitle,
            ]}
          >
            여행 지역을 선택해 주세요
          </Text>


          {rows.map(
            (
              row,
              rowIndex,
            ) => {
              const y =
                TWO_COL_START_Y +
                rowIndex *
                  (
                    TWO_COL_ROW_H +
                    TWO_COL_ROW_GAP
                  );


              return row.map(
                (
                  item,
                  colIndex,
                ) => (
                  <OptionButton
                    key={
                      item
                    }

                    label={
                      item
                    }

                    selected={
                      draft.place ===
                      item
                    }

                    onPress={() =>
                      setDraft(
                        (
                          current,
                        ) => ({
                          ...current,

                          place:
                            item,
                        }),
                      )
                    }

                    style={abs(
                      TWO_COL_X[
                        colIndex
                      ],

                      y,

                      TWO_COL_W,

                      TWO_COL_ROW_H,
                    )}
                  />
                ),
              );
            },
          )}
        </>
      );
    };


  // =======================================================
  // Step 2 기간
  // =======================================================

  const renderDurationStep =
    () => (
      <>
        {DURATION_ROWS.map(
          (
            row,
            rowIndex,
          ) => {
            const y =
              TWO_COL_START_Y +
              rowIndex *
                (
                  TWO_COL_ROW_H +
                  TWO_COL_ROW_GAP
                );


            return row.map(
              (
                item,
                colIndex,
              ) => (
                <OptionButton
                  key={
                    item
                  }

                  label={
                    item
                  }

                  selected={
                    draft.duration ===
                    item
                  }

                  onPress={() =>
                    setDraft(
                      (
                        current,
                      ) => ({
                        ...current,

                        duration:
                          item,
                      }),
                    )
                  }

                  style={abs(
                    TWO_COL_X[
                      colIndex
                    ],

                    y,

                    TWO_COL_W,

                    TWO_COL_ROW_H,
                  )}
                />
              ),
            );
          },
        )}
      </>
    );


  // =======================================================
  // Step 3 동행
  // =======================================================

  const renderCompanionStep =
    () => (
      <>
        {COMPANION_ROWS.map(
          (
            row,
            rowIndex,
          ) => {
            const y =
              TWO_COL_START_Y +
              rowIndex *
                (
                  TWO_COL_ROW_H +
                  TWO_COL_ROW_GAP
                );


            return row.map(
              (
                item,
                colIndex,
              ) => (
                <OptionButton
                  key={
                    item.label
                  }

                  label={
                    item.label
                  }

                  sublabel={
                    item.sublabel
                  }

                  selected={
                    draft.companions ===
                    item.label
                  }

                  onPress={() =>
                    setDraft(
                      (
                        current,
                      ) => ({
                        ...current,

                        companions:
                          item.label,
                      }),
                    )
                  }

                  style={abs(
                    TWO_COL_X[
                      colIndex
                    ],

                    y,

                    TWO_COL_W,

                    TWO_COL_ROW_H,
                  )}
                />
              ),
            );
          },
        )}
      </>
    );


  // =======================================================
  // Step 4 테마
  // =======================================================

  const toggleTheme = (
    theme: string,
  ) => {
    setDraft(
      (
        current,
      ) => ({
        ...current,

        themes:
          current.themes.includes(
            theme,
          )
            ? current.themes.filter(
                (
                  item,
                ) =>
                  item !==
                  theme,
              )

            : [
                ...current.themes,
                theme,
              ],
      }),
    );
  };


  const renderThemeStep =
    () => (
      <>
        {THEME_ROWS.map(
          (
            row,
            rowIndex,
          ) => {
            const y =
              TWO_COL_START_Y +
              rowIndex *
                (
                  TWO_COL_ROW_H +
                  TWO_COL_ROW_GAP
                );


            return row.map(
              (
                item,
                colIndex,
              ) => (
                <OptionButton
                  key={
                    item
                  }

                  label={
                    item
                  }

                  selected={
                    draft.themes.includes(
                      item,
                    )
                  }

                  onPress={() =>
                    toggleTheme(
                      item,
                    )
                  }

                  style={abs(
                    TWO_COL_X[
                      colIndex
                    ],

                    y,

                    TWO_COL_W,

                    TWO_COL_ROW_H,
                  )}
                />
              ),
            );
          },
        )}
      </>
    );


  // =======================================================
  // Step 5 강도
  // =======================================================

  const renderIntensityStep =
    () => (
      <>
        {INTENSITY_ITEMS.map(
          (
            item,
            index,
          ) => {
            const y =
              INTENSITY_START_Y +
              index *
                (
                  INTENSITY_ROW_H +
                  INTENSITY_ROW_GAP
                );


            return (
              <Fragment
                key={
                  item.label
                }
              >
                {item.badge && (
                  <Text
                    style={[
                      abs(
                        INTENSITY_ROW_X,
                        y -
                          16,
                        80,
                        14,
                      ),

                      styles.badge,
                    ]}
                  >
                    {
                      item.badge
                    }
                  </Text>
                )}


                <OptionButton
                  label={
                    item.label
                  }

                  sublabel={
                    item.sublabel
                  }

                  selected={
                    draft.travelIntensity ===
                    item.label
                  }

                  onPress={() =>
                    setDraft(
                      (
                        current,
                      ) => ({
                        ...current,

                        travelIntensity:
                          item.label,
                      }),
                    )
                  }

                  style={abs(
                    INTENSITY_ROW_X,

                    y,

                    INTENSITY_ROW_W,

                    INTENSITY_ROW_H,
                  )}
                />
              </Fragment>
            );
          },
        )}
      </>
    );


  // =======================================================
  // Step 6 예산
  // =======================================================

  const noPreference =
    draft.budget ===
    null;


  const selectedAmount =
    draft.budget !==
    null
      ? Number(
          draft.budget,
        )

      : BUDGET_TICKS[
          1
        ].amount;


  const nearestTick =
    BUDGET_TICKS.reduce(
      (
        closest,
        tick,
      ) =>
        Math.abs(
          tick.amount -
            selectedAmount,
        ) <
        Math.abs(
          closest.amount -
            selectedAmount,
        )
          ? tick
          : closest,
    );


  const handleX =
    TRACK_X +
    nearestTick.fraction *
      TRACK_W;


  const selectBudget = (
    amount: number,
  ) => {
    setDraft(
      (
        current,
      ) => ({
        ...current,

        budget:
          String(
            amount,
          ),
      }),
    );
  };


  const toggleNoPreference =
    () => {
      setDraft(
        (
          current,
        ) => ({
          ...current,

          budget:
            current.budget ===
            null
              ? String(
                  BUDGET_TICKS[
                    1
                  ].amount,
                )

              : null,
        }),
      );
    };


  const renderBudgetStep =
    () => (
      <>
        {!noPreference && (
          <Text
            style={[
              abs(
                handleX -
                  45,

                TRACK_Y -
                  34,

                90,

                18,
              ),

              styles.tooltip,
            ]}
          >
            {formatWon(
              nearestTick.amount,
            )}
          </Text>
        )}


        <View
          style={[
            abs(
              TRACK_X,
              TRACK_Y,
              TRACK_W,
              2,
            ),

            styles.track,
          ]}
        />


        {BUDGET_TICKS.map(
          (
            tick,
          ) => {
            const cx =
              TRACK_X +
              tick.fraction *
                TRACK_W;


            const isHandle =
              !noPreference &&
              tick.amount ===
                nearestTick.amount;


            const size =
              isHandle
                ? 18
                : 8;


            return (
              <Pressable
                key={
                  tick.amount
                }

                hitSlop={
                  10
                }

                onPress={() =>
                  selectBudget(
                    tick.amount,
                  )
                }

                style={[
                  abs(
                    cx -
                      size /
                        2,

                    TRACK_Y +
                      1 -
                      size /
                        2,

                    size,

                    size,
                  ),

                  styles.dot,

                  isHandle
                    ? styles.dotHandle
                    : styles.dotSmall,
                ]}
              />
            );
          },
        )}


        {BUDGET_TICKS.map(
          (
            tick,
          ) => {
            const cx =
              TRACK_X +
              tick.fraction *
                TRACK_W;


            return (
              <Text
                key={`label-${tick.amount}`}
                style={[
                  abs(
                    cx -
                      45,

                    TRACK_Y +
                      20,

                    90,

                    18,
                  ),

                  styles.tickLabel,
                ]}
              >
                {formatWon(
                  tick.amount,
                )}
              </Text>
            );
          },
        )}


        <Pressable
          onPress={
            toggleNoPreference
          }

          style={[
            abs(
              TRACK_X +
                TRACK_W -
                110,

              TRACK_Y +
                50,

              110,

              20,
            ),

            styles.checkboxRow,
          ]}
        >
          <View
            style={[
              styles.checkbox,

              noPreference &&
                styles.checkboxChecked,
            ]}
          />


          <Text
            style={
              styles.checkboxLabel
            }
          >
            상관 없음
          </Text>
        </Pressable>
      </>
    );


  // =======================================================
  // 현재 Step
  // =======================================================

  const renderCurrentStep =
    () => {
      switch (
        step
      ) {
        case 1:
          return renderRegionStep();

        case 2:
          return renderDurationStep();

        case 3:
          return renderCompanionStep();

        case 4:
          return renderThemeStep();

        case 5:
          return renderIntensityStep();

        case 6:
          return renderBudgetStep();

        default:
          return null;
      }
    };


  // =======================================================
  // Footer
  // =======================================================

  const footer =
    step === 6
      ? {
          type:
            'button' as const,

          label:
            '일정 생성하기',

          onPress:
            () =>
              router.push(
                '/planner/ai-recommend/loading',
              ),
        }

      : {
          type:
            'chevron' as const,

          onPress:
            goNext,

          disabled:
            !canGoNext,
        };


  // =======================================================
  // Render
  // =======================================================

  return (
    <AiRecommendModal
      currentStep={
        step
      }

      onBack={
        goBack
      }

      footer={
        footer
      }
    >
      {
        renderCurrentStep()
      }
    </AiRecommendModal>
  );
}


// =========================================================
// Style
// =========================================================

const styles =
  StyleSheet.create({
    sectionTitle: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        13,

      color:
        Colors.primary,
    },


    centerMessage: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        13,

      textAlign:
        'center',

      color:
        Colors.textBody,
    },


    errorMessage: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        13,

      textAlign:
        'center',

      color:
        Colors.primary,
    },


    badge: {
      fontFamily:
        FontFamily.bold,

      fontSize:
        12,

      color:
        Colors.primary,
    },


    tooltip: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        13,

      color:
        Colors.primary,

      textAlign:
        'center',
    },


    track: {
      backgroundColor:
        Colors.primaryShadow,

      borderRadius:
        1,
    },


    dot: {
      borderRadius:
        999,
    },


    dotSmall: {
      backgroundColor:
        Colors.primary,
    },


    dotHandle: {
      backgroundColor:
        Colors.white,

      borderWidth:
        3,

      borderColor:
        Colors.primary,
    },


    tickLabel: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        13,

      color:
        Colors.primary,

      textAlign:
        'center',
    },


    checkboxRow: {
      flexDirection:
        'row',

      alignItems:
        'center',

      gap:
        6,
    },


    checkbox: {
      width:
        14,

      height:
        14,

      borderWidth:
        1.3,

      borderColor:
        Colors.primary,

      borderRadius:
        3,
    },


    checkboxChecked: {
      backgroundColor:
        Colors.primary,
    },


    checkboxLabel: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        12,

      color:
        Colors.primary,
    },
  });