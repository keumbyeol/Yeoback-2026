import { ScheduleSwitcher } from '@/features/planner/schedule/components/ScheduleSwitcher';
import {

  useFocusEffect,

  useRouter,

} from 'expo-router';



import {

  useCallback,

  useEffect,

  useMemo,

  useState,

} from 'react';



import {

  Pressable,

  ScrollView,

  Text,

  TextInput,

  View,

} from 'react-native';



import { AppShell } from '@/common/components/layout/AppShell';

import { ListButton } from '@/features/planner/tool/components/ListButton';

import { MapPlacePanel } from '@/features/planner/map/components/MapPlacePanel';

import { WishlistPanel } from '@/features/planner/schedule/components/WishlistPanel';

import { NoActivePlanner } from '@/features/planner/schedule/components/NoActivePlanner';

import { TripSwitcher } from '@/features/planner/tool/components/TripSwitcher';

import { CardWalletIcon } from '@/features/planner/tool/components/icons';



import {

  Colors,

  FontFamily,

} from '@/constants/theme';



import {

  addDetail,

  deleteDetail,

  getPlanner,

  updateDetail,

  type PlannerDetail,

  type PlannerWithDetails,

} from '@/api/planner';



import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';



import {

  addPlannerChangeListener,

} from '@/services/websocket';



import type {

  WishItem,

} from '@/api/wishlist';





const TAG_BY_PLACE_TYPE: Record<

  string,

  PlannerCategory | undefined

> = {

  PLACE: '관광',

  RESTAURANT: '식당',

  ACCOMMODATION: '숙소',

};





const dot = (

  iso?: string | null,

) =>

  iso

    ? iso.replaceAll(

        '-',

        '.',

      )

    : '';





type PlannerCategory =

  | '숙소'

  | '식당'

  | '교통'

  | '관광'

  | '기타';





const CATEGORIES:

  PlannerCategory[] = [

    '숙소',

    '식당',

    '교통',

    '관광',

    '기타',

  ];





const CATEGORY_STYLE: Record<

  PlannerCategory,

  {

    backgroundColor: string;

    borderColor: string;

    textColor: string;

  }

> = {



  숙소: {

    backgroundColor:

      '#EEE9FF',



    borderColor:

      '#C9BCFF',



    textColor:

      '#5C45B8',

  },





  식당: {

    backgroundColor:

      '#FFF0E5',



    borderColor:

      '#FFD0AD',



    textColor:

      '#B85F20',

  },





  교통: {

    backgroundColor:

      '#E7F1FF',



    borderColor:

      '#B8D6FF',



    textColor:

      '#2C67A8',

  },





  관광: {

    backgroundColor:

      '#E7F8EE',



    borderColor:

      '#B9E6CA',



    textColor:

      '#2F7D4D',

  },





  기타: {

    backgroundColor:

      '#F1F3F6',



    borderColor:

      '#D9DEE6',



    textColor:

      '#697386',

  },

};





const COLS = [

  {

    key: 'date',

    label: '날짜',

    flex: 1.6,

  },

  {

    key: 'time',

    label: '시간',

    flex: 1.2,

  },

  {

    key: 'place',

    label: '장소',

    flex: 1.8,

  },

  {

    key: 'duration',

    label: '소요시간',

    flex: 1.3,

  },

  {

    key: 'amount',

    label: '금액',

    flex: 1.5,

  },

  {

    key: 'category',

    label: '카테고리',

    flex: 1.1,

  },

] as const;





type DataRow = {

  detailId: number;

  dayNumber: number;

  travelOrder: number;

  date: string;

  time: string;

  place: string;

  location: string;

  duration: string;

  amount: string;

  currency: string;

  category: PlannerCategory;

  memo?: string;

};





type DayButton = {

  dayNumber: number;

  date: string;

  label: string;

};





function parseIsoDate(

  iso: string,

) {

  const [

    year,

    month,

    day,

  ] =

    iso

      .split('-')

      .map(Number);



  return new Date(

    year,

    (month ?? 1) - 1,

    day ?? 1,

  );

}





function formatDateFromDay(

  startDate:

    string | null,

  dayNumber:

    number,

) {



  if (

    !startDate

  ) {

    return `${dayNumber}일차`;

  }





  const date =

    parseIsoDate(

      startDate,

    );





  date.setDate(

    date.getDate() +

      dayNumber -

      1,

  );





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





  return `${year}.${month}.${day}`;

}





function formatShortDate(

  iso: string,

) {



  const date =

    parseIsoDate(

      iso,

    );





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





  return `${month}.${day}`;

}





function buildDays(

  startDate:

    string | null,



  endDate:

    string | null,

): DayButton[] {



  if (

    !startDate ||

    !endDate

  ) {

    return [];

  }





  const start =

    parseIsoDate(

      startDate,

    );





  const end =

    parseIsoDate(

      endDate,

    );





  const result:

    DayButton[] = [];





  const cursor =

    new Date(

      start,

    );





  let dayNumber =

    1;





  while (

    cursor <= end

  ) {



    const year =

      cursor.getFullYear();





    const month =

      String(

        cursor.getMonth() + 1,

      ).padStart(

        2,

        '0',

      );





    const day =

      String(

        cursor.getDate(),

      ).padStart(

        2,

        '0',

      );





    const iso =

      `${year}-${month}-${day}`;





    result.push({

      dayNumber,



      date:

        iso,



      label:

        `${dayNumber}일차 · ${formatShortDate(

          iso,

        )}`,

    });





    cursor.setDate(

      cursor.getDate() +

        1,

    );





    dayNumber +=

      1;

  }





  return result;

}





function dateTextToDayNumber(

  value:

    string,



  startDate:

    string | null,



  endDate:

    string | null,

) {



  if (

    !startDate ||

    !endDate

  ) {

    return null;

  }





  const normalized =

    value

      .trim()

      .replaceAll(

        '.',

        '-',

      )

      .replaceAll(

        '/',

        '-',

      );





  const parts =

    normalized

      .split('-')

      .map(

        Number,

      );





  let target:

    Date;





  if (

    parts.length ===

    3

  ) {



    const [

      year,

      month,

      day,

    ] =

      parts;





    target =

      new Date(

        year,

        month - 1,

        day,

      );



  } else if (

    parts.length ===

    2

  ) {



    const [

      month,

      day,

    ] =

      parts;





    const start =

      parseIsoDate(

        startDate,

      );





    target =

      new Date(

        start.getFullYear(),

        month - 1,

        day,

      );



  } else {



    return null;

  }





  const start =

    parseIsoDate(

      startDate,

    );





  const end =

    parseIsoDate(

      endDate,

    );





  const targetOnly =

    new Date(

      target.getFullYear(),

      target.getMonth(),

      target.getDate(),

    );





  if (

    targetOnly <

      start ||

    targetOnly >

      end

  ) {

    return null;

  }





  const DAY_MS =

    24 *

    60 *

    60 *

    1000;





  return (

    Math.floor(

      (

        targetOnly.getTime() -

        start.getTime()

      ) /

        DAY_MS,

    ) + 1

  );

}





function getCategory(

  detail:

    PlannerDetail,

): PlannerCategory {



  if (

    CATEGORIES.includes(

      detail.customTag as

        PlannerCategory,

    )

  ) {

    return detail.customTag as

      PlannerCategory;

  }





  switch (

    detail.placeType

  ) {



    case 'ACCOMMODATION':

      return '숙소';



    case 'RESTAURANT':

      return '식당';



    case 'PLACE':

      return '관광';



    default:

      return '기타';

  }

}





function toRow(

  detail:

    PlannerDetail,



  startDate:

    string | null,

): DataRow {



  return {

    detailId:

      detail.detailId,



    dayNumber:

      detail.dayNumber ??

      1,



    travelOrder:

      detail.travelOrder ??

      1,



    date:

      formatDateFromDay(

        startDate,

        detail.dayNumber ??

          1,

      ),



    time:

      detail.time ??

      '',



    place:

      detail.placeName ??

      '',



    location:

      detail.placeAddress ??

      '',



    duration:

      detail.duration ??

      '',



    amount:

      detail.price ??

      '',



    currency:

      detail.currency ??

      '₩',



    category:

      getCategory(

        detail,

      ),



    memo:

      detail.memo ??

      undefined,

  };

}





function parseAmount(

  value?:

    string | null,

) {



  if (

    !value

  ) {

    return 0;

  }





  const amount =

    Number(

      value.replace(

        /[^0-9.-]/g,

        '',

      ),

    );





  return Number.isFinite(

    amount,

  )

    ? amount

    : 0;

}





export default function DataScreen() {



  const router =

    useRouter();





  const [

    plannerId,

    ,

    plannerIdReady,

  ] =

    useActivePlannerId();





  const [

    planner,

    setPlanner,

  ] =

    useState<PlannerWithDetails | null>(

      null,

    );





  const [

    loading,

    setLoading,

  ] =

    useState(

      true,

    );





  const [

    loadError,

    setLoadError,

  ] =

    useState(

      '',

    );





  // ===========================================================================

  // Side panel

  // ===========================================================================



  const [

    sidePanel,

    setSidePanel,

  ] =

    useState<

      'wishlist' |

      'map' |

      null

    >(

      null,

    );





  const [

    rows,

    setRows,

  ] =

    useState<

      DataRow[]

    >(

      [],

    );





  // null = 전체 보기

  // number = 해당 날짜

  const [

    selectedDayNumber,

    setSelectedDayNumber,

  ] =

    useState<

      number | null

    >(

      null,

    );





  useEffect(() => {



    setSidePanel(

      null,

    );



  }, [

    plannerId,

  ]);





  // ===========================================================================

  // Planner 조회

  // ===========================================================================



  const loadPlanner =

    useCallback(

      async () => {



        if (

          !plannerId

        ) {

          return;

        }





        try {



          const data =

            await getPlanner(

              plannerId,

            );





          const detailRows =

            [

              ...(

                data.details ??

                []

              ),

            ]

              .sort(

                (

                  a,

                  b,

                ) =>

                  (

                    a.dayNumber ??

                    1

                  ) -

                    (

                      b.dayNumber ??

                      1

                    ) ||

                  (

                    a.travelOrder ??

                    1

                  ) -

                    (

                      b.travelOrder ??

                      1

                    ),

              )

              .map(

                (

                  detail,

                ) =>

                  toRow(

                    detail,

                    data.startDate,

                  ),

              );





          setPlanner(

            data,

          );





          setRows(

            detailRows,

          );





          setLoadError(

            '',

          );



        } catch (

          error

        ) {



          console.error(

            'Data planner 조회 실패:',

            error,

          );





          setLoadError(

            '여행 정보를 불러오지 못했어요.',

          );



        } finally {



          setLoading(

            false,

          );

        }



      },

      [

        plannerId,

      ],

    );





  // ===========================================================================

  // 실시간 공동 편집

  // Timeline / Note에서 TravelDetail이 변경되면

  // 현재 Data 화면도 즉시 최신 데이터를 다시 조회한다.

  // ===========================================================================



  useEffect(() => {



    if (

      !plannerIdReady ||

      !plannerId

    ) {

      return;

    }





    const unsubscribe =

      addPlannerChangeListener(

        plannerId,



        (

          event,

        ) => {



          if (

            event.type !==

            'DETAIL_CHANGED'

          ) {

            return;

          }





          console.log(

            '[Data] DETAIL_CHANGED 수신',

            event,

          );





          void loadPlanner();

        },

      );





    return () => {

      unsubscribe();

    };



  }, [

    plannerId,

    plannerIdReady,

    loadPlanner,

  ]);





  // ===========================================================================

  // 화면 Focus 시 최신 데이터 조회

  // ===========================================================================



  useFocusEffect(

    useCallback(

      () => {



        if (

          !plannerIdReady

        ) {

          return;

        }





        let cancelled =

          false;





        const refresh =

          async () => {



            if (

              !plannerId

            ) {



              if (

                !cancelled

              ) {

                setPlanner(

                  null,

                );



                setRows(

                  [],

                );



                setSelectedDayNumber(

                  null,

                );



                setLoading(

                  false,

                );

              }



              return;

            }





            if (

              !cancelled

            ) {

              setLoading(

                true,

              );



              setLoadError(

                '',

              );

            }





            try {



              const data =

                await getPlanner(

                  plannerId,

                );





              if (

                cancelled

              ) {

                return;

              }





              const detailRows =

                [

                  ...(

                    data.details ??

                    []

                  ),

                ]

                  .sort(

                    (

                      a,

                      b,

                    ) =>

                      (

                        a.dayNumber ??

                        1

                      ) -

                        (

                          b.dayNumber ??

                          1

                        ) ||

                      (

                        a.travelOrder ??

                        1

                      ) -

                        (

                          b.travelOrder ??

                          1

                        ),

                  )

                  .map(

                    (

                      detail,

                    ) =>

                      toRow(

                        detail,

                        data.startDate,

                      ),

                  );





              setPlanner(

                data,

              );





              setRows(

                detailRows,

              );





              setLoadError(

                '',

              );





              /*

               * 플래너 자체가 바뀌었을 때는 전체 보기로.

               * 동일 planner의 timeline 변경 후 재진입은

               * 기존 선택 탭을 유지해도 괜찮음.

               */

              setSelectedDayNumber(

                (current) => {



                  if (

                    current ==

                    null

                  ) {

                    return null;

                  }





                  const valid =

                    buildDays(

                      data.startDate,

                      data.endDate,

                    ).some(

                      (day) =>

                        day.dayNumber ===

                        current,

                    );





                  return valid

                    ? current

                    : null;

                },

              );





            } catch (

              error

            ) {



              console.error(

                'Data planner focus 조회 실패:',

                error,

              );





              if (

                !cancelled

              ) {

                setLoadError(

                  '여행 정보를 불러오지 못했어요.',

                );

              }



            } finally {



              if (

                !cancelled

              ) {

                setLoading(

                  false,

                );

              }

            }

          };





        void refresh();





        return () => {

          cancelled =

            true;

        };



      },

      [

        plannerId,

        plannerIdReady,

      ],

    ),

  );





  // ===========================================================================

  // 날짜

  // ===========================================================================



  const days =

    useMemo(

      () =>

        buildDays(

          planner?.startDate ??

            null,



          planner?.endDate ??

            null,

        ),

      [

        planner?.startDate,

        planner?.endDate,

      ],

    );





  const visibleRows =

    useMemo(

      () => {



        if (

          selectedDayNumber ==

          null

        ) {

          return rows;

        }





        return rows.filter(

          (row) =>

            row.dayNumber ===

            selectedDayNumber,

        );



      },

      [

        rows,

        selectedDayNumber,

      ],

    );





  // ===========================================================================

  // 셀 수정

  // ===========================================================================



  const updateCell = (

    detailId:

      number,



    field:

      | 'date'

      | 'time'

      | 'place'

      | 'duration'

      | 'amount',



    value:

      string,

  ) => {



    setRows(

      (prev) =>

        prev.map(

          (row) =>

            row.detailId ===

            detailId

              ? {

                  ...row,

                  [field]:

                    value,

                }

              : row,

        ),

    );

  };





  const persistRow =

    async (

      detailId:

        number,

    ) => {



      const row =

        rows.find(

          (item) =>

            item.detailId ===

            detailId,

        );





      if (

        !row ||

        !planner

      ) {

        return;

      }





      const nextDayNumber =

        dateTextToDayNumber(

          row.date,

          planner.startDate,

          planner.endDate,

        ) ??

        row.dayNumber;





      try {



        await updateDetail(

          row.detailId,

          {

            dayNumber:

              nextDayNumber,



            travelOrder:

              row.travelOrder,



            customTitle:

              row.place.trim() ||

              undefined,



            customLocation:

              row.location.trim() ||

              undefined,



            customTag:

              row.category,



            duration:

              row.duration.trim() ||

              undefined,



            time:

              row.time.trim() ||

              undefined,



            price:

              row.amount.trim() ||

              undefined,



            currency:

              row.currency ||

              '₩',



            memo:

              row.memo,

          },

        );





        await loadPlanner();



      } catch (

        error

      ) {



        console.error(

          'Data row 저장 실패:',

          error,

        );

      }

    };





  // ===========================================================================

  // 카테고리 변경

  // ===========================================================================



  const cycleCategory =

    async (

      row:

        DataRow,

    ) => {



      const currentIndex =

        CATEGORIES.indexOf(

          row.category,

        );





      const nextCategory =

        CATEGORIES[

          (

            currentIndex +

            1

          ) %

            CATEGORIES.length

        ];





      setRows(

        (prev) =>

          prev.map(

            (item) =>

              item.detailId ===

              row.detailId

                ? {

                    ...item,

                    category:

                      nextCategory,

                  }

                : item,

          ),

      );





      try {



        await updateDetail(

          row.detailId,

          {

            dayNumber:

              row.dayNumber,



            travelOrder:

              row.travelOrder,



            customTitle:

              row.place.trim() ||

              undefined,



            customLocation:

              row.location.trim() ||

              undefined,



            customTag:

              nextCategory,



            duration:

              row.duration.trim() ||

              undefined,



            time:

              row.time.trim() ||

              undefined,



            price:

              row.amount.trim() ||

              undefined,



            currency:

              row.currency ||

              '₩',



            memo:

              row.memo,

          },

        );





        await loadPlanner();



      } catch (

        error

      ) {



        console.error(

          '카테고리 변경 실패:',

          error,

        );





        await loadPlanner();

      }

    };





  // ===========================================================================

  // 행 추가

  // ===========================================================================



  const addRow =

    async () => {



      if (

        !plannerId

      ) {

        return;

      }





      let dayNumber =

        selectedDayNumber;





      if (

        dayNumber ==

        null

      ) {



        const lastRow =

          rows[

            rows.length -

              1

          ];





        dayNumber =

          lastRow?.dayNumber ??

          1;

      }





      const sameDayRows =

        rows.filter(

          (row) =>

            row.dayNumber ===

            dayNumber,

        );





      const nextTravelOrder =

        sameDayRows.reduce(

          (

            max,

            row,

          ) =>

            Math.max(

              max,

              row.travelOrder,

            ),

          0,

        ) + 1;





      try {



        await addDetail(

          plannerId,

          {

            customTitle:

              '새 일정',



            customTag:

              '기타',



            currency:

              '₩',



            dayNumber,



            travelOrder:

              nextTravelOrder,

          },

        );





        await loadPlanner();



      } catch (

        error

      ) {



        console.error(

          'Data 일정 추가 실패:',

          error,

        );

      }

    };





  // ===========================================================================

  // 행 삭제

  // ===========================================================================



  const removeRow =

    async (

      detailId:

        number,

    ) => {



      try {



        await deleteDetail(

          detailId,

        );





        await loadPlanner();



      } catch (

        error

      ) {



        console.error(

          'Data 일정 삭제 실패:',

          error,

        );

      }

    };





  // ===========================================================================

  // 찜 장소 플래너에 추가

  // 날짜 탭이 선택되어 있으면 해당 일차,

  // 전체 보기 상태면 1일차에 추가

  // ===========================================================================



  const addWishlistItemToPlanner =

    async (

      wish:

        WishItem,

    ) => {



      if (

        !plannerId

      ) {

        return;

      }





      const targetDayNumber =

        selectedDayNumber ??

        1;





      const maxOrder =

        rows

          .filter(

            (row) =>

              row.dayNumber ===

              targetDayNumber,

          )

          .reduce(

            (

              max,

              row,

            ) =>

              Math.max(

                max,

                row.travelOrder ??

                  0,

              ),

            0,

          );





      try {



        await addDetail(

          plannerId,

          {

            placeType:

              wish.placeType,



            placeId:

              wish.placeId,



            customTag:

              TAG_BY_PLACE_TYPE[

                wish.placeType

              ] ??

              '기타',



            dayNumber:

              targetDayNumber,



            travelOrder:

              maxOrder +

              1,

          },

        );





        await loadPlanner();



      } catch (

        error

      ) {



        console.error(

          '찜 장소 Data 추가 실패:',

          error,

        );

      }

    };





  // ===========================================================================

  // 예산

  // ===========================================================================



  const totalSpent =

    useMemo(

      () =>

        rows.reduce(

          (

            sum,

            row,

          ) =>

            sum +

            parseAmount(

              row.amount,

            ),

          0,

        ),

      [

        rows,

      ],

    );





  const totalBudget =

    planner?.totalBudget ??

    null;





  const spentRatio =

    totalBudget &&

    totalBudget > 0

      ? Math.min(

          1,

          totalSpent /

            totalBudget,

        )

      : 0;





  // ===========================================================================

  // 방어 화면

  // ===========================================================================



  if (

    !plannerIdReady

  ) {

    return null;

  }





  if (

    !plannerId

  ) {

    return (

      <AppShell

        activeRoute="/planner/schedule/data"

        mode="planner"
        flexContent

      >

        <NoActivePlanner />

      </AppShell>

    );

  }





  if (

    loading

  ) {

    return (

      <AppShell

        activeRoute="/planner/schedule/data"

        mode="planner"
        flexContent

      >

        <Text

          style={

            styles.emptyLabel

          }

        >

          불러오는 중...

        </Text>

      </AppShell>

    );

  }





  if (

    loadError ||

    !planner

  ) {

    return (

      <AppShell

        activeRoute="/planner/schedule/data"

        mode="planner"
        flexContent

      >

        <Text

          style={

            styles.emptyLabel

          }

        >

          {loadError ||

            '여행 정보를 찾을 수 없어요.'}

        </Text>

      </AppShell>

    );

  }





  // ===========================================================================

  // Render

  // ===========================================================================



  return (

    <AppShell

      activeRoute="/planner/schedule/data"

      mode="planner"
      flexContent

    >



      <View

        style={

          styles.workspace

        }

      >



        <ScrollView

          style={

            styles.screenScroll

          }



        contentContainerStyle={

          styles.screenScrollContent

        }



          showsVerticalScrollIndicator={

            false

          }

        >

        <View

          style={

            styles.page

          }

        >



          <ScheduleSwitcher />

          <View

            style={

              styles.headerBlock

            }

          >

            <Text

              style={

                styles.tripTitle

              }

              numberOfLines={

                1

              }

            >

              {planner.title}

            </Text>





            <Text

              style={

                styles.tripDate

              }

            >

              {dot(

                planner.startDate,

              )}

              {' - '}

              {dot(

                planner.endDate,

              )}

            </Text>

          </View>





          {/* ============================================================ */}

          {/* Toolbar */}

          {/* ============================================================ */}



          <View

            style={

              styles.toolbarRow

            }

          >



            <View

              style={

                styles.toolbarLeft

              }

            >



              <TripSwitcher

                onCreateNew={() =>

                  router.push(

                    '/planner/creation/new',

                  )

                }



                style={

                  styles.switcherWrap

                }

              />





              <ScrollView

                horizontal



                showsHorizontalScrollIndicator={

                  false

                }



                contentContainerStyle={

                  styles.dayTabsContent

                }



                style={

                  styles.dayTabsScroll

                }

              >



                <Pressable

                  onPress={() =>

                    setSelectedDayNumber(

                      null,

                    )

                  }



                  style={[

                    styles.dayButton,



                    selectedDayNumber ==

                      null &&

                      styles.dayButtonActive,

                  ]}

                >

                  <Text

                    style={[

                      styles.dayButtonText,



                      selectedDayNumber ==

                        null &&

                        styles.dayButtonTextActive,

                    ]}

                  >

                    전체 보기

                  </Text>

                </Pressable>





                {days.map(

                  (day) => {



                    const active =

                      selectedDayNumber ===

                      day.dayNumber;





                    return (

                      <Pressable

                        key={

                          day.date

                        }



                        onPress={() =>

                          setSelectedDayNumber(

                            day.dayNumber,

                          )

                        }



                        style={[

                          styles.dayButton,



                          active &&

                            styles.dayButtonActive,

                        ]}

                      >

                        <Text

                          style={[

                            styles.dayButtonText,



                            active &&

                              styles.dayButtonTextActive,

                          ]}

                        >

                          {day.label}

                        </Text>

                      </Pressable>

                    );

                  },

                )}

              </ScrollView>

            </View>





            <ListButton

  plannerId={plannerId}



  onWishlist={() =>

    setSidePanel(

      (current) =>

        current === 'wishlist'

          ? null

          : 'wishlist',

    )

  }



  onMapPlace={() =>

    setSidePanel(

      (current) =>

        current === 'map'

          ? null

          : 'map',

    )

  }



  onShare={() =>

    console.log(

      '여행 공유하기',

    )

  }

/>



          </View>





          {/* ============================================================ */}

          {/* Table */}

          {/* ============================================================ */}



          <View

            style={

              styles.table

            }

          >



            <View

              style={

                styles.headerRow

              }

            >

              <Text

                style={

                  styles.headerLabelIdx

                }

              />





              {COLS.map(

                (col) => (



                  <Text

                    key={

                      col.key

                    }



                    style={[

                      styles.headerLabel,



                      {

                        flex:

                          col.flex,

                      },

                    ]}

                  >

                    {col.label}

                  </Text>

                ),

              )}





              <View

                style={

                  styles.addColSpacer

                }

              />

            </View>





            {visibleRows.length ===

            0 ? (



              <View

                style={

                  styles.emptyRow

                }

              >

                <Text

                  style={

                    styles.emptyRowText

                  }

                >

                  {selectedDayNumber ==

                  null

                    ? '등록된 일정이 아직 없어요.'

                    : '이 날짜에는 등록된 일정이 없어요.'}

                </Text>

              </View>



            ) : (



              visibleRows.map(

                (row) => {



                  const categoryStyle =

                    CATEGORY_STYLE[

                      row.category

                    ];





                  const globalIndex =

                    rows.findIndex(

                      (item) =>

                        item.detailId ===

                        row.detailId,

                    ) + 1;





                  return (

                    <View

                      key={

                        row.detailId

                      }



                      style={

                        styles.dataRow

                      }

                    >



                      <Text

                        style={

                          styles.cellIndex

                        }

                      >

                        {globalIndex}

                      </Text>





                      <TextInput

                        value={

                          row.date

                        }



                        onChangeText={(

                          value,

                        ) =>

                          updateCell(

                            row.detailId,

                            'date',

                            value,

                          )

                        }



                        onBlur={() =>

                          persistRow(

                            row.detailId,

                          )

                        }



                        placeholder="날짜"



                        placeholderTextColor={

                          Colors.primaryMuted

                        }



                        autoComplete="off"



                        style={[

                          styles.cellInput,



                          {

                            flex:

                              1.6,

                          },

                        ]}

                      />





                      <TextInput

                        value={

                          row.time

                        }



                        onChangeText={(

                          value,

                        ) =>

                          updateCell(

                            row.detailId,

                            'time',

                            value,

                          )

                        }



                        onBlur={() =>

                          persistRow(

                            row.detailId,

                          )

                        }



                        placeholder="시간"



                        placeholderTextColor={

                          Colors.primaryMuted

                        }



                        autoComplete="off"



                        style={[

                          styles.cellInput,



                          {

                            flex:

                              1.2,

                          },

                        ]}

                      />





                      <TextInput

                        value={

                          row.place

                        }



                        onChangeText={(

                          value,

                        ) =>

                          updateCell(

                            row.detailId,

                            'place',

                            value,

                          )

                        }



                        onBlur={() =>

                          persistRow(

                            row.detailId,

                          )

                        }



                        placeholder="장소"



                        placeholderTextColor={

                          Colors.primaryMuted

                        }



                        autoComplete="off"



                        style={[

                          styles.cellInput,



                          {

                            flex:

                              1.8,

                          },

                        ]}

                      />





                      <TextInput

                        value={

                          row.duration

                        }



                        onChangeText={(

                          value,

                        ) =>

                          updateCell(

                            row.detailId,

                            'duration',

                            value,

                          )

                        }



                        onBlur={() =>

                          persistRow(

                            row.detailId,

                          )

                        }



                        placeholder="소요시간"



                        placeholderTextColor={

                          Colors.primaryMuted

                        }



                        autoComplete="off"



                        style={[

                          styles.cellInput,



                          {

                            flex:

                              1.3,

                          },

                        ]}

                      />





                      <View

                        style={[

                          styles.amountCell,



                          {

                            flex:

                              1.5,

                          },

                        ]}

                      >

                        <Text

                          style={

                            styles.currencyText

                          }

                        >

                          {row.currency ||

                            '₩'}

                        </Text>





                        <TextInput

                          value={

                            row.amount

                          }



                          onChangeText={(

                            value,

                          ) =>

                            updateCell(

                              row.detailId,

                              'amount',

                              value,

                            )

                          }



                          onBlur={() =>

                            persistRow(

                              row.detailId,

                            )

                          }



                          placeholder="금액"



                          placeholderTextColor={

                            Colors.primaryMuted

                          }



                          autoComplete="off"



                          style={

                            styles.amountInput

                          }

                        />

                      </View>





                      <View

                        style={[

                          styles.categoryCell,



                          {

                            flex:

                              1.1,

                          },

                        ]}

                      >



                        <Pressable

                          style={[

                            styles.categoryChip,



                            {

                              backgroundColor:

                                categoryStyle.backgroundColor,



                              borderColor:

                                categoryStyle.borderColor,

                            },

                          ]}



                          onPress={() =>

                            cycleCategory(

                              row,

                            )

                          }

                        >

                          <Text

                            style={[

                              styles.categoryChipText,



                              {

                                color:

                                  categoryStyle.textColor,

                              },

                            ]}

                          >

                            {row.category}

                          </Text>

                        </Pressable>

                      </View>





                      <View

                        style={

                          styles.addColSpacer

                        }

                      >



                        <Pressable

                          onPress={() =>

                            removeRow(

                              row.detailId,

                            )

                          }



                          hitSlop={

                            8

                          }



                          style={({

                            pressed,

                          }) => [

                            styles.deleteButton,



                            pressed &&

                              styles.deleteButtonPressed,

                          ]}

                        >

                          <Text

                            style={

                              styles.deleteButtonText

                            }

                          >

                            ×

                          </Text>

                        </Pressable>

                      </View>

                    </View>

                  );

                },

              )

            )}





            <Pressable

              style={

                styles.addRow

              }



              onPress={

                addRow

              }

            >

              <Text

                style={

                  styles.plus

                }

              >

                +

              </Text>

            </Pressable>

          </View>





          {/* ============================================================ */}

          {/* Budget */}

          {/* ============================================================ */}



          <View

            style={

              styles.budgetBox

            }

          >



            <CardWalletIcon

              size={

                36

              }

            />





            <View

              style={

                styles.budgetLeft

              }

            >

              <Text

                style={

                  styles.budgetTitle

                }

              >

                총 여행 예산 :{' '}

                {totalBudget !=

                null

                  ? `₩ ${totalBudget.toLocaleString()}`

                  : '미설정'}

              </Text>





              <View

                style={

                  styles.progressTrack

                }

              >



                <View

                  style={[

                    styles.progressFill,



                    {

                      width:

                        `${Math.round(

                          spentRatio *

                            100,

                        )}%`,

                    },

                  ]}

                />





                <Text

                  style={

                    styles.progressLabel

                  }

                >

                  {Math.round(

                    spentRatio *

                      100,

                  )}

                  %

                </Text>

              </View>





              <Text

                style={

                  styles.balanceText

                }

              >

                잔액 :{' '}

                {totalBudget !=

                null

                  ? `₩ ${(

                      totalBudget -

                      totalSpent

                    ).toLocaleString()}`

                  : '-'}

              </Text>

            </View>





            <Text

              style={

                styles.budgetTitle

              }

            >

              지출 합계 : ₩{' '}

              {totalSpent.toLocaleString()}

            </Text>

          </View>

          </View>

        </ScrollView>





        {sidePanel ===

          'wishlist' && (



          <View

            style={[

              styles.sidePanelWrap,

              styles.wishlistSidePanelWrap,

            ]}

          >

            <WishlistPanel

              onClose={() =>

                setSidePanel(

                  null,

                )

              }



              onAddToPlanner={

                addWishlistItemToPlanner

              }

            />

          </View>

        )}





        {sidePanel ===

          'map' && (



          <View

            style={[

              styles.sidePanelWrap,

              styles.mapSidePanelWrap,

            ]}

          >

            <MapPlacePanel

              planner={

                planner

              }



              onClose={() =>

                setSidePanel(

                  null,

                )

              }

            />

          </View>

        )}



      </View>



    </AppShell>

  );

}





const styles = {



  workspace: {

    flex: 1,



    flexDirection:

      'row' as const,



    minWidth: 0,



    gap: 16,



    paddingRight: 32,

  },



  screenScroll: {

    flex: 1,



    minWidth: 0,

  },



  sidePanelWrap: {

    flexShrink: 0,



    paddingTop: 32,



    paddingBottom: 40,

  },



  wishlistSidePanelWrap: {

    width: 320,

  },



  mapSidePanelWrap: {

    width: 340,

  },



  screenScrollContent: {

    flexGrow: 1,

    paddingBottom: 40,

  },



  page: {

    flexGrow: 1,

    padding: 32,

    gap: 20,

  },



  headerBlock: {

    gap: 8,

  },



  tripTitle: {

    fontFamily:

      FontFamily.logo,



    fontSize: 30,



    color:

      Colors.primary,

  },



  tripDate: {

    fontFamily:

      FontFamily.regular,



    fontSize: 17,



    color:

      Colors.primary,

  },



  toolbarRow: {

    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    justifyContent:

      'space-between' as const,



    gap: 16,



    zIndex: 2000,



    elevation: 2000,

  },



  toolbarLeft: {

    flex: 1,



    minWidth: 0,



    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    gap: 14,

  },



  switcherWrap: {

    position:

      'relative' as const,



    zIndex: 2001,



    elevation: 2001,



    flexShrink: 0,

  },



  dayTabsScroll: {

    flex: 1,



    flexGrow: 1,



    minWidth: 0,

  },



  dayTabsContent: {

    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    gap: 10,



    paddingRight: 8,

  },



  dayButton: {

    minHeight: 38,



    paddingHorizontal: 16,



    borderRadius: 19,



    borderWidth: 1,



    borderColor:

      '#D8E1EF',



    backgroundColor:

      Colors.white,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,

  },



  dayButtonActive: {

    borderColor:

      Colors.primary,



    backgroundColor:

      '#EAF2FF',

  },



  dayButtonText: {

    fontFamily:

      FontFamily.medium,



    fontSize: 13,



    color:

      Colors.primaryMuted,

  },



  dayButtonTextActive: {

    fontFamily:

      FontFamily.semiBold,



    color:

      Colors.primary,

  },



  table: {

    borderWidth: 1,



    borderColor:

      Colors.primaryMuted,



    borderRadius: 8,



    overflow:

      'hidden' as const,

  },



  headerRow: {

    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    height: 30,



    paddingHorizontal: 16,



    gap: 12,



    backgroundColor:

      '#EAF2FF',

  },



  headerLabelIdx: {

    width: 30,

  },



  headerLabel: {

    fontFamily:

      FontFamily.medium,



    fontSize: 14,



    color:

      Colors.primary,



    textAlign:

      'center' as const,

  },



  addColSpacer: {

    width: 40,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,

  },



  dataRow: {

    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    minHeight: 51,



    paddingHorizontal: 16,



    paddingVertical: 10,



    gap: 12,



    borderTopWidth: 1,



    borderColor:

      Colors.primaryMuted,

  },



  emptyRow: {

    height: 72,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,



    borderTopWidth: 1,



    borderColor:

      Colors.primaryMuted,

  },



  emptyRowText: {

    fontFamily:

      FontFamily.regular,



    fontSize: 14,



    color:

      Colors.primaryMuted,

  },



  addRow: {

    height: 42,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,



    borderTopWidth: 1,



    borderColor:

      Colors.primaryMuted,

  },



  plus: {

    fontFamily:

      FontFamily.light,



    fontSize: 18,



    color:

      Colors.primaryMuted,



    textAlign:

      'center' as const,

  },



  cellIndex: {

    width: 30,



    fontFamily:

      FontFamily.light,



    fontSize: 14,



    color:

      Colors.primaryMuted,



    textAlign:

      'center' as const,

  },



  cellInput: {

    minWidth: 0,



    fontFamily:

      FontFamily.regular,



    fontSize: 14,



    color:

      Colors.primary,



    padding: 0,



    textAlign:

      'center' as const,



    outlineStyle:

      'none' as any,

  },



  amountCell: {

    minWidth: 0,



    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,



    gap: 6,

  },



  currencyText: {

    width: 14,



    fontFamily:

      FontFamily.regular,



    fontSize: 13,



    color:

      Colors.primaryMuted,



    textAlign:

      'left' as const,

  },



  amountInput: {

    width: 72,



    fontFamily:

      FontFamily.regular,



    fontSize: 14,



    color:

      Colors.primary,



    padding: 0,



    textAlign:

      'right' as const,



    outlineStyle:

      'none' as any,

  },



  categoryCell: {

    alignItems:

      'center' as const,

  },



  categoryChip: {

    minWidth: 58,



    height: 26,



    paddingHorizontal: 12,



    borderRadius: 13,



    borderWidth: 1,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,

  },



  categoryChipText: {

    fontFamily:

      FontFamily.medium,



    fontSize: 12,

  },



  deleteButton: {

    width: 24,



    height: 24,



    borderRadius: 12,



    alignItems:

      'center' as const,



    justifyContent:

      'center' as const,

  },



  deleteButtonPressed: {

    backgroundColor:

      '#FDECEC',

  },



  deleteButtonText: {

    fontFamily:

      FontFamily.regular,



    fontSize: 18,



    color:

      Colors.primaryMuted,



    lineHeight: 20,

  },



  emptyLabel: {

    fontFamily:

      FontFamily.regular,



    fontSize: 15,



    color:

      Colors.primaryMuted,



    padding: 32,

  },



  budgetBox: {

    flexDirection:

      'row' as const,



    alignItems:

      'center' as const,



    gap: 20,



    padding: 20,



    borderRadius: 12,



    borderWidth: 1.5,



    borderColor:

      Colors.primary,



    marginBottom: 12,

  },



  budgetLeft: {

    flex: 1,



    gap: 8,

  },



  budgetTitle: {

    fontFamily:

      FontFamily.semiBold,



    fontSize: 15,



    color:

      Colors.primary,

  },



  progressTrack: {

    height: 10,



    borderRadius: 5,



    backgroundColor:

      '#E1E9F5',



    overflow:

      'hidden' as const,



    justifyContent:

      'center' as const,

  },



  progressFill: {

    position:

      'absolute' as const,



    left: 0,



    top: 0,



    bottom: 0,



    borderRadius: 5,



    backgroundColor:

      Colors.primary,

  },



  progressLabel: {

    position:

      'absolute' as const,



    alignSelf:

      'center' as const,



    fontFamily:

      FontFamily.medium,



    fontSize: 9,



    color:

      Colors.white,

  },



  balanceText: {

    fontFamily:

      FontFamily.regular,



    fontSize: 13,



    color:

      Colors.primaryMuted,

  },

};