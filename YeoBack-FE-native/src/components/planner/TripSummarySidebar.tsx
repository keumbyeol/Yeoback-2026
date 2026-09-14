import {
  Platform,
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import {
  useCallback,
  useEffect,
  useRef,
} from 'react';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';


export type DaySummaryEntry = {
  date: string;
  label: string;
  summary?: string;
};


export type DayDropLayout = {
  x: number;
  y: number;
  width: number;
  height: number;
};


type Props = {
  days: DaySummaryEntry[];

  selectedDay: number;

  onSelectDay: (
    index: number,
  ) => void;

  totalBudget?: number | null;

  /**
   * Timeline 카드가 현재 드래그 중인지.
   */
  dragActive?: boolean;

  /**
   * 현재 드롭 대상으로 잡힌 날짜 index.
   */
  dropTargetDay?: number | null;

  /**
   * 웹 hover용.
   *
   * 모바일에서는 TimelineScreen의
   * 좌표 충돌 판정에서도 동일 함수를 사용한다.
   */
  onDropTargetChange?: (
    index: number | null,
  ) => void;

  /**
   * 모바일 드롭 판정을 위해
   * 날짜 row의 화면 절대 좌표를 TimelineScreen에 전달.
   */
  onDayMeasured?: (
    index: number,
    layout: DayDropLayout,
  ) => void;
};


const DAY_ROW_HEIGHT =
  64;


export function TripSummarySidebar({
  days,
  selectedDay,
  onSelectDay,
  totalBudget,
  dragActive = false,
  dropTargetDay = null,
  onDropTargetChange,
  onDayMeasured,
}: Props) {

  /**
   * 날짜별 View ref.
   *
   * measureInWindow()를 이용해서
   * screen 기준 좌표를 구한다.
   */
  const rowRefs =
    useRef<
      Record<
        number,
        View | null
      >
    >({});


  const measureDay =
    useCallback(
      (
        index: number,
      ) => {

        const row =
          rowRefs.current[
            index
          ];


        if (!row) {
          return;
        }


        row.measureInWindow(
          (
            x,
            y,
            width,
            height,
          ) => {

            onDayMeasured?.(
              index,
              {
                x,
                y,
                width,
                height,
              },
            );
          },
        );
      },
      [
        onDayMeasured,
      ],
    );


  /**
   * 드래그를 시작할 때
   * 모든 row의 절대 좌표를 다시 측정한다.
   *
   * 화면이 스크롤된 상태에서도
   * 최신 위치를 사용하기 위함.
   */
  useEffect(() => {

    if (
      !dragActive
    ) {
      return;
    }


    const timer =
      setTimeout(
        () => {

          days.forEach(
            (
              _,
              index,
            ) => {
              measureDay(
                index,
              );
            },
          );

        },
        0,
      );


    return () => {
      clearTimeout(
        timer,
      );
    };

  }, [
    dragActive,
    days,
    measureDay,
  ]);


  const handleRowLayout =
    (
      index: number,
      _event:
        LayoutChangeEvent,
    ) => {

      /**
       * onLayout의 x/y는 부모 상대좌표라서
       * 직접 사용하지 않고 measureInWindow()를 호출한다.
       */
      requestAnimationFrame(
        () => {
          measureDay(
            index,
          );
        },
      );
    };


  return (
    <View
      style={
        styles.panel
      }
    >
      <Text
        style={
          styles.title
        }
      >
        여행 요약
      </Text>


      <View
        style={
          styles.list
        }
      >
        {days.map(
          (
            day,
            index,
          ) => {

            const isSelected =
              index ===
              selectedDay;


            const isDropTarget =
              dragActive &&
              dropTargetDay ===
                index;


            return (
              <View
                key={`${day.date}-${index}`}

                ref={(
                  ref,
                ) => {
                  rowRefs.current[
                    index
                  ] =
                    ref;
                }}

                collapsable={
                  false
                }

                onLayout={(
                  event,
                ) =>
                  handleRowLayout(
                    index,
                    event,
                  )
                }
              >
                <Pressable
                  onPress={() => {
                    /**
                     * 드래그 중에는 날짜 클릭으로
                     * selectedDay가 바뀌지 않게 한다.
                     */
                    if (
                      dragActive
                    ) {
                      return;
                    }

                    onSelectDay(
                      index,
                    );
                  }}

                  /**
                   * ================================
                   * WEB
                   * ================================
                   *
                   * 기존 hover 드롭 그대로 유지.
                   */
                  onHoverIn={() => {

                    if (
                      Platform.OS ===
                        'web' &&
                      dragActive
                    ) {
                      onDropTargetChange?.(
                        index,
                      );
                    }
                  }}

                  onHoverOut={() => {

                    if (
                      Platform.OS ===
                        'web' &&
                      dragActive &&
                      dropTargetDay ===
                        index
                    ) {
                      onDropTargetChange?.(
                        null,
                      );
                    }
                  }}

                  style={[
                    styles.dayItem,

                    dragActive &&
                      styles.dayItemDragEnabled,

                    isDropTarget &&
                      styles.dayItemDropTarget,
                  ]}
                >
                  <View
                    style={[
                      styles.dot,

                      isSelected &&
                        styles.dotActive,

                      isDropTarget &&
                        styles.dotDropTarget,
                    ]}
                  />


                  <View
                    style={
                      styles.dayContent
                    }
                  >
                    <Text
                      style={[
                        styles.dayDate,

                        isSelected &&
                          styles.dayDateActive,

                        isDropTarget &&
                          styles.dayDateDropTarget,
                      ]}
                      numberOfLines={
                        1
                      }
                    >
                      {day.date ||
                        day.label}
                    </Text>


                    <Text
                      style={[
                        styles.daySummary,

                        isDropTarget &&
                          styles.daySummaryDropTarget,
                      ]}
                      numberOfLines={
                        1
                      }
                    >
                      {isDropTarget
                        ? '여기에 놓아 이동'
                        : day.summary ||
                          '일정 없음'}
                    </Text>
                  </View>
                </Pressable>
              </View>
            );
          },
        )}
      </View>


      {totalBudget != null && (
        <View
          style={
            styles.budgetBlock
          }
        >
          <Text
            style={
              styles.budgetLabel
            }
          >
            총 여행 예산 :
          </Text>


          <Text
            style={
              styles.budgetValue
            }
          >
            ₩{' '}
            {totalBudget.toLocaleString()}
          </Text>
        </View>
      )}
    </View>
  );
}


const styles = {
  panel: {
    width: 240,

    backgroundColor:
      Colors.white,

    borderRadius: 16,

    padding: 18,

    boxShadow:
      '0px 2px 10px rgba(0, 31, 97, 0.08)',

    gap: 14,

    alignSelf:
      'flex-start' as const,

    zIndex: 20,

    elevation: 20,
  },


  title: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 18,

    color:
      Colors.primary,
  },


  list: {
    gap: 2,
  },


  dayItem: {
    flexDirection:
      'row' as const,

    gap: 10,

    alignItems:
      'center' as const,

    minHeight:
      DAY_ROW_HEIGHT,

    paddingVertical: 8,

    paddingHorizontal: 6,

    borderBottomWidth: 1,

    borderBottomColor:
      '#F2F4F8',

    borderRadius: 10,

    borderWidth: 1,

    borderColor:
      'transparent',
  },


  dayItemDragEnabled: {
    borderColor:
      '#E2EAF5',
  },


  dayItemDropTarget: {
    borderColor:
      Colors.primary,

    backgroundColor:
      '#EAF2FF',

    transform: [
      {
        scale: 1.02,
      },
    ],
  },


  dayContent: {
    flex: 1,
  },


  dot: {
    width: 9,

    height: 9,

    borderRadius: 5,

    backgroundColor:
      Colors.primaryMuted,
  },


  dotActive: {
    backgroundColor:
      Colors.primary,
  },


  dotDropTarget: {
    width: 11,

    height: 11,

    borderRadius: 6,

    backgroundColor:
      Colors.primary,
  },


  dayDate: {
    fontFamily:
      FontFamily.medium,

    fontSize: 15,

    color:
      Colors.primaryMuted,
  },


  dayDateActive: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },


  dayDateDropTarget: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },


  daySummary: {
    fontFamily:
      FontFamily.regular,

    fontSize: 13,

    color:
      Colors.primaryMuted,

    marginTop: 3,
  },


  daySummaryDropTarget: {
    fontFamily:
      FontFamily.medium,

    color:
      Colors.primary,
  },


  budgetBlock: {
    borderTopWidth: 1,

    borderTopColor:
      '#EEF1F6',

    paddingTop: 14,

    gap: 4,
  },


  budgetLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize: 13,

    color:
      Colors.primaryMuted,
  },


  budgetValue: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 19,

    color:
      Colors.primary,
  },
};