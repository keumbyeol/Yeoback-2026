import { ScheduleSwitcher } from '@/features/planner/schedule/components/ScheduleSwitcher';
import { useRouter } from 'expo-router';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type NativeTouchEvent,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import DraggableFlatList, {
  type RenderItemParams,
} from 'react-native-draggable-flatlist';

import { AppShell } from '@/common/components/layout/AppShell';
import { ListButton } from '@/features/planner/tool/components/ListButton';
import { NoActivePlanner } from '@/features/planner/schedule/components/NoActivePlanner';
import { PlaceSearchModal } from '@/features/planner/schedule/modals/PlaceSearchModal';

import { WishlistPanel } from '@/features/planner/schedule/components/WishlistPanel';
import { MapPlacePanel } from '@/features/planner/map/components/MapPlacePanel';

import {
  TimelineCard,
  type TimelineTag,
} from '@/features/planner/schedule/components/TimelineCard';

import {
  TripSummarySidebar,
  type DayDropLayout,
} from '@/features/planner/schedule/components/TripSummarySidebar';

import { TripSwitcher } from '@/features/planner/tool/components/TripSwitcher';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  addDetail,
  deleteDetail,
  getPlanner,
  updateDetail,
  uploadPlannerImage,
  uploadPlannerImageFile,
  type PlannerDetail,
  type PlannerWithDetails,
} from '@/api/planner';

import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';
import {
  addPlannerChangeListener,
} from '@/services/websocket';
import type {
  SearchResult,
} from '@/api/search';

import type {
  WishItem,
} from '@/api/wishlist';


const TAGS:
  TimelineTag[] = [
    '교통',
    '식당',
    '숙소',
    '관광',
    '기타',
  ];


const WEEKDAYS = [
  '일',
  '월',
  '화',
  '수',
  '목',
  '금',
  '토',
];


const TAG_BY_PLACE_TYPE: Record<
  string,
  TimelineTag | undefined
> = {
  PLACE:
    '관광',

  RESTAURANT:
    '식당',

  ACCOMMODATION:
    '숙소',
};


const ITEM_HEIGHT =
  90;


const MOBILE_DROP_PADDING =
  12;


// =============================================================================
// Helper
// =============================================================================

function parseIsoDate(
  iso: string,
) {

  const [
    y,
    m,
    d,
  ] =
    iso
      .split('-')
      .map(Number);


  return new Date(
    y,
    (m ?? 1) - 1,
    d ?? 1,
  );
}


const dot = (
  iso?:
    string | null,
) =>
  iso
    ? iso.replaceAll(
        '-',
        '.',
      )
    : '';


type DayEntry = {
  date: string;
  label: string;
};


function buildDays(
  startDate:
    string | null,

  endDate:
    string | null,
): DayEntry[] {

  if (
    !startDate ||
    !endDate
  ) {

    return [
      {
        date: '',
        label: '1일차',
      },
    ];
  }


  const start =
    parseIsoDate(
      startDate,
    );


  const end =
    parseIsoDate(
      endDate,
    );


  const days:
    DayEntry[] = [];


  for (
    const d =
      new Date(start);

    d <= end;

    d.setDate(
      d.getDate() + 1,
    )
  ) {

    const mm =
      String(
        d.getMonth() + 1,
      ).padStart(
        2,
        '0',
      );


    const dd =
      String(
        d.getDate(),
      ).padStart(
        2,
        '0',
      );


    days.push({
      date:
        `${mm}.${dd}(${WEEKDAYS[d.getDay()]})`,

      label:
        `${days.length + 1}일차`,
    });
  }


  return days.length >
    0
    ? days
    : [
        {
          date: '',
          label: '1일차',
        },
      ];
}


function parseAmount(
  price?:
    string | null,
) {

  if (!price) {

    return 0;
  }


  const num =
    Number(
      price.replace(
        /[^0-9.-]/g,
        '',
      ),
    );


  return Number.isFinite(
    num,
  )
    ? num
    : 0;
}


// =============================================================================
// Screen
// =============================================================================

export default function TimelineScreen() {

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


  // ===========================================================================
  // Drag 상태
  // ===========================================================================

  const [
    draggingDetailId,
    setDraggingDetailId,
  ] =
    useState<number | null>(
      null,
    );


  const [
    dropTargetDay,
    setDropTargetDay,
  ] =
    useState<number | null>(
      null,
    );


  const dropTargetDayRef =
    useRef<number | null>(
      null,
    );


  const draggedDetailRef =
    useRef<PlannerDetail | null>(
      null,
    );


  const dayDropLayoutsRef =
    useRef<
      Record<
        number,
        DayDropLayout
      >
    >({});


  const handleDropTargetChange =
    (
      dayIndex:
        number | null,
    ) => {

      dropTargetDayRef.current =
        dayIndex;


      setDropTargetDay(
        dayIndex,
      );
    };


  const handleDayMeasured =
    (
      index:
        number,

      layout:
        DayDropLayout,
    ) => {

      dayDropLayoutsRef.current[
        index
      ] =
        layout;
    };


  const handleNativeDragMove =
    (
      pageX:
        number,

      pageY:
        number,
    ) => {

      if (
        draggedDetailRef.current ==
          null
      ) {

        return;
      }


      let nextTarget:
        number | null =
          null;


      const entries =
        Object.entries(
          dayDropLayoutsRef.current,
        );


      for (
        const [
          indexString,
          layout,
        ] of entries
      ) {

        const index =
          Number(
            indexString,
          );


        const minX =
          layout.x -
          MOBILE_DROP_PADDING;


        const maxX =
          layout.x +
          layout.width +
          MOBILE_DROP_PADDING;


        const minY =
          layout.y -
          MOBILE_DROP_PADDING;


        const maxY =
          layout.y +
          layout.height +
          MOBILE_DROP_PADDING;


        const inside =
          pageX >=
            minX &&
          pageX <=
            maxX &&
          pageY >=
            minY &&
          pageY <=
            maxY;


        if (
          inside
        ) {

          nextTarget =
            index;


          break;
        }
      }


      if (
        dropTargetDayRef.current !==
        nextTarget
      ) {

        handleDropTargetChange(
          nextTarget,
        );
      }
    };


  const handleNativeTouchMove =
    (
      event:
        NativeTouchEvent,
    ) => {

      if (
        Platform.OS ===
        'web'
      ) {

        return;
      }


      handleNativeDragMove(
        event.pageX,
        event.pageY,
      );
    };


  // ===========================================================================
  // WEB 날짜 드롭 좌표 추적
  // ===========================================================================

  useEffect(() => {

    if (
      Platform.OS !==
        'web' ||
      draggingDetailId ===
        null
    ) {

      return;
    }


    const handleWebPointerMove =
      (
        event:
          PointerEvent,
      ) => {

        handleNativeDragMove(
          event.clientX,
          event.clientY,
        );
      };


    const handleWebMouseMove =
      (
        event:
          MouseEvent,
      ) => {

        handleNativeDragMove(
          event.clientX,
          event.clientY,
        );
      };


    window.addEventListener(
      'pointermove',
      handleWebPointerMove,
      true,
    );


    window.addEventListener(
      'mousemove',
      handleWebMouseMove,
      true,
    );


    return () => {

      window.removeEventListener(
        'pointermove',
        handleWebPointerMove,
        true,
      );


      window.removeEventListener(
        'mousemove',
        handleWebMouseMove,
        true,
      );
    };

  }, [
    draggingDetailId,
  ]);


  const clearDragState =
    () => {

      draggedDetailRef.current =
        null;


      dropTargetDayRef.current =
        null;


      setDraggingDetailId(
        null,
      );


      setDropTargetDay(
        null,
      );
    };


  // ===========================================================================
  // Planner 조회
  // ===========================================================================

  const loadPlanner =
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


        setPlanner(
          data,
        );


        setLoadError(
          '',
        );

      } catch (
        error
      ) {

        console.error(
          '🔥 getPlanner 실패:',
          error,
        );


        setLoadError(
          '여행 정보를 불러오지 못했어요.',
        );
      }
    };
  // ===========================================================================
  // 실시간 Timeline 동기화
  // ===========================================================================

  useEffect(() => {

    if (
      !plannerIdReady ||
      !plannerId
    ) {

      return;
    }


    console.log(
      '[Timeline] planner change listener 등록:',
      plannerId,
    );


    const unsubscribe =
      addPlannerChangeListener(
        plannerId,

        (
          event,
        ) => {

          console.log(
            '[Timeline] 실시간 변경 수신:',
            event,
          );


          if (
            event.type !==
            'DETAIL_CHANGED'
          ) {

            return;
          }


          console.log(
            '[Timeline] DETAIL_CHANGED → 플래너 다시 조회',
          );


          void loadPlanner();
        },
      );


    return () => {

      console.log(
        '[Timeline] planner change listener 해제:',
        plannerId,
      );


      unsubscribe();
    };

  }, [
    plannerId,
    plannerIdReady,
  ]);

  useEffect(() => {

    if (
      !plannerIdReady
    ) {

      return;
    }


    let cancelled =
      false;


    (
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


            setLoading(
              false,
            );
          }


          return;
        }


        setLoading(
          true,
        );


        setLoadError(
          '',
        );


        try {

          const data =
            await getPlanner(
              plannerId,
            );


          if (
            !cancelled
          ) {

            setPlanner(
              data,
            );
          }

        } catch (
          error
        ) {

          console.error(
            '🔥 getPlanner 실패:',
            error,
          );


          if (
            !cancelled
          ) {

            setPlanner(
              null,
            );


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
      }
    )();


    return () => {

      cancelled =
        true;
    };

  }, [
    plannerId,
    plannerIdReady,
  ]);


  // ===========================================================================
  // 날짜
  // ===========================================================================

  const days =
    useMemo(
      () =>
        planner
          ? buildDays(
              planner.startDate,
              planner.endDate,
            )
          : [],
      [
        planner,
      ],
    );


  const [
    selectedDay,
    setSelectedDay,
  ] =
    useState(
      0,
    );


  useEffect(() => {

    setSelectedDay(
      0,
    );


    setSidePanel(
      null,
    );

  }, [
    plannerId,
  ]);


  useEffect(() => {

    if (
      selectedDay >
      days.length - 1
    ) {

      setSelectedDay(
        Math.max(
          0,
          days.length - 1,
        ),
      );
    }

  }, [
    days.length,
    selectedDay,
  ]);


  // ===========================================================================
  // 일정
  // ===========================================================================

  const scheduleByDay =
    useMemo(
      () => {

        const map:
          Record<
            number,
            PlannerDetail[]
          > = {};


        for (
          const detail of
            planner?.details ??
            []
        ) {

          const dayIndex =
            detail.dayNumber -
            1;


          if (
            !map[
              dayIndex
            ]
          ) {

            map[
              dayIndex
            ] = [];
          }


          map[
            dayIndex
          ].push(
            detail,
          );
        }


        for (
          const key of
            Object.keys(
              map,
            )
        ) {

          map[
            Number(
              key,
            )
          ].sort(
            (
              a,
              b,
            ) =>
              a.travelOrder -
              b.travelOrder,
          );
        }


        return map;

      },
      [
        planner,
      ],
    );


  const currentSchedule =
    scheduleByDay[
      selectedDay
    ] ?? [];


  const daySummaries =
    useMemo(
      () =>
        days.map(
          (
            day,
            index,
          ) => ({
            ...day,

            summary:
              scheduleByDay[
                index
              ]?.[0]
                ?.placeName ??
              undefined,
          }),
        ),
      [
        days,
        scheduleByDay,
      ],
    );


  // ===========================================================================
  // 예상 지출
  // ===========================================================================

  const expenseTotals =
    useMemo(
      () => {

        const totals:
          Record<
            string,
            number
          > = {};


        for (
          const item of
            currentSchedule
        ) {

          const currency =
            item.currency?.trim() ||
            '₩';


          totals[
            currency
          ] =
            (
              totals[
                currency
              ] ??
              0
            ) +
            parseAmount(
              item.price,
            );
        }


        return totals;

      },
      [
        currentSchedule,
      ],
    );


  // ===========================================================================
  // Form
  // ===========================================================================

  const [
    editingIndex,
    setEditingIndex,
  ] =
    useState<number | null>(
      null,
    );


  const [
    form,
    setForm,
  ] =
    useState<{
      title: string;
      location: string;
      duration: string;
      time: string;
      price: string;
      tag?: TimelineTag;
    }>({
      title: '',
      location: '',
      duration: '',
      time: '',
      price: '',
      tag: undefined,
    });


  const [
    saving,
    setSaving,
  ] =
    useState(
      false,
    );


  // ===========================================================================
  // 검색/DB 장소 수정 여부
  // placeId가 있는 일정은 검색해서 추가한 장소이므로
  // 장소 원본 정보인 제목/장소는 수정하지 못하게 잠근다.
  // ===========================================================================

  const editingItem =
    editingIndex !== null &&
    editingIndex !== -1
      ? currentSchedule[
          editingIndex
        ]
      : null;


  const isDatabasePlace =
    editingItem?.placeId != null;


  // ===========================================================================
  // 이미지
  // ===========================================================================

  const [
    imagePreviewUrl,
    setImagePreviewUrl,
  ] =
    useState<string | null>(
      null,
    );


  const [
    pendingCustomImageUrl,
    setPendingCustomImageUrl,
  ] =
    useState<
      string | undefined
    >(
      undefined,
    );


  const [
    imageUploading,
    setImageUploading,
  ] =
    useState(
      false,
    );


  const [
    imageUploadError,
    setImageUploadError,
  ] =
    useState(
      '',
    );


  // ===========================================================================
  // 새 일정
  // ===========================================================================

  const openNewItemForm =
    () => {

      setForm({
        title: '',
        location: '',
        duration: '',
        time: '',
        price: '',
        tag: undefined,
      });


      setImagePreviewUrl(
        null,
      );


      setPendingCustomImageUrl(
        undefined,
      );


      setImageUploadError(
        '',
      );


      setEditingIndex(
        -1,
      );
    };


  // ===========================================================================
  // 일정 수정
  // ===========================================================================

  const openEditItemForm =
    (
      index:
        number,
    ) => {

      const item =
        currentSchedule[
          index
        ];


      if (
        !item
      ) {

        return;
      }


      setForm({
        title:
          item.placeName ??
          '',

        location:
          item.placeAddress ??
          '',

        duration:
          item.duration ??
          '',

        time:
          item.time ??
          '',

        price:
          item.price ??
          '',

        tag:
          (
            (
              item.customTag as
                | TimelineTag
                | null
                | undefined
            ) &&
            [
              '교통',
              '식당',
              '숙소',
              '관광',
              '기타',
            ].includes(
              item.customTag as
                TimelineTag,
            )
              ? (
                  item.customTag as
                    TimelineTag
                )
              : undefined
          ) ??
          TAG_BY_PLACE_TYPE[
            item.placeType ??
              ''
          ] ??
          '기타',
      });


      setImagePreviewUrl(
        item.imageUrl ??
        null,
      );


      setPendingCustomImageUrl(
        undefined,
      );


      setImageUploadError(
        '',
      );


      setEditingIndex(
        index,
      );
    };


  // ===========================================================================
  // 이미지 선택
  // ===========================================================================

  const pickImage =
    async () => {

      try {

        setImageUploadError(
          '',
        );


        if (
          Platform.OS !==
          'web'
        ) {

          const permission =
            await ImagePicker
              .requestMediaLibraryPermissionsAsync();


          if (
            !permission.granted
          ) {

            setImageUploadError(
              '사진 접근 권한이 필요해요.',
            );


            return;
          }
        }


        const result =
          await ImagePicker
            .launchImageLibraryAsync({
              mediaTypes:
                [
                  'images',
                ],

              allowsEditing:
                false,

              quality:
                0.85,
            });


        if (
          result.canceled ||
          !result.assets ||
          result.assets.length ===
            0
        ) {

          return;
        }


        const asset =
          result.assets[
            0
          ];


        setImageUploading(
          true,
        );


        let uploaded:
          | {
              imageUrl:
                string;
            }
          | undefined;


        if (
          Platform.OS ===
            'web' &&
          asset.file
        ) {

          uploaded =
            await uploadPlannerImageFile(
              asset.file,
            );

        } else {

          uploaded =
            await uploadPlannerImage({
              uri:
                asset.uri,

              name:
                asset.fileName ??
                `planner-image-${Date.now()}.jpg`,

              type:
                asset.mimeType ??
                'image/jpeg',
            });
        }


        if (
          !uploaded?.imageUrl
        ) {

          throw new Error(
            '업로드된 이미지 URL을 받지 못했습니다.',
          );
        }


        setImagePreviewUrl(
          uploaded.imageUrl,
        );


        setPendingCustomImageUrl(
          uploaded.imageUrl,
        );

      } catch (
        error
      ) {

        console.error(
          '🔥 이미지 업로드 실패:',
          error,
        );


        setImageUploadError(
          '사진 업로드에 실패했어요.',
        );

      } finally {

        setImageUploading(
          false,
        );
      }
    };


  // ===========================================================================
  // 일정 저장
  // ===========================================================================

  const saveForm =
    async () => {

      if (
        !form.title.trim() ||
        !plannerId
      ) {

        return;
      }


      if (
        imageUploading
      ) {

        return;
      }


      try {

        setSaving(
          true,
        );


        if (
          editingIndex ===
          -1
        ) {

          const maxOrder =
            currentSchedule.reduce(
              (
                max,
                item,
              ) =>
                Math.max(
                  max,
                  item.travelOrder ??
                    0,
                ),
              0,
            );


          await addDetail(
            plannerId,
            {
              customTitle:
                form.title.trim(),

              customLocation:
                form.location.trim() ||
                undefined,

              customTag:
                form.tag,

              duration:
                form.duration.trim() ||
                undefined,

              time:
                form.time.trim() ||
                undefined,

              price:
                form.price.trim() ||
                undefined,

              dayNumber:
                selectedDay +
                1,

              travelOrder:
                maxOrder +
                1,

              customImageUrl:
                pendingCustomImageUrl,
            },
          );

        } else if (
          editingIndex !==
          null
        ) {

          const target =
            currentSchedule[
              editingIndex
            ];


          if (
            target
          ) {

            await updateDetail(
              target.detailId,
              {
                customTitle:
                  form.title.trim(),

                customLocation:
                  form.location.trim() ||
                  undefined,

                customTag:
                  form.tag,

                duration:
                  form.duration.trim() ||
                  undefined,

                time:
                  form.time.trim() ||
                  undefined,

                price:
                  form.price.trim() ||
                  undefined,

                dayNumber:
                  target.dayNumber,

                travelOrder:
                  target.travelOrder,

                customImageUrl:
                  pendingCustomImageUrl,
              },
            );
          }
        }


        await loadPlanner();


        setEditingIndex(
          null,
        );


        setImagePreviewUrl(
          null,
        );


        setPendingCustomImageUrl(
          undefined,
        );


        setImageUploadError(
          '',
        );

      } catch (
        error
      ) {

        console.error(
          '🔥 일정 저장 실패:',
          error,
        );

      } finally {

        setSaving(
          false,
        );
      }
    };


  // ===========================================================================
  // 같은 날짜 순서 변경
  // ===========================================================================

  const saveSameDayOrder =
    async (
      reorderedItems:
        PlannerDetail[],
    ) => {

      try {

        await Promise.all(
          reorderedItems.map(
            (
              item,
              index,
            ) =>
              updateDetail(
                item.detailId,
                {
                  dayNumber:
                    selectedDay +
                    1,

                  travelOrder:
                    index +
                    1,
                },
              ),
          ),
        );


        await loadPlanner();

      } catch (
        error
      ) {

        console.error(
          '🔥 타임라인 순서 저장 실패:',
          error,
        );


        await loadPlanner();
      }
    };


  // ===========================================================================
  // 다른 날짜로 이동
  // ===========================================================================

  const moveDetailToDay =
    async (
      item:
        PlannerDetail,

      targetDayIndex:
        number,
    ) => {

      if (
        !planner
      ) {

        return;
      }


      const sourceDayNumber =
        item.dayNumber;


      const targetDayNumber =
        targetDayIndex +
        1;


      if (
        sourceDayNumber ===
        targetDayNumber
      ) {

        return;
      }


      const sourceItems =
        planner.details
          .filter(
            (
              detail,
            ) =>
              detail.dayNumber ===
                sourceDayNumber &&
              detail.detailId !==
                item.detailId,
          )
          .sort(
            (
              a,
              b,
            ) =>
              a.travelOrder -
              b.travelOrder,
          );


      const targetItems =
        planner.details
          .filter(
            (
              detail,
            ) =>
              detail.dayNumber ===
                targetDayNumber &&
              detail.detailId !==
                item.detailId,
          )
          .sort(
            (
              a,
              b,
            ) =>
              a.travelOrder -
              b.travelOrder,
          );


      const sourceUpdates =
        sourceItems.map(
          (
            detail,
            index,
          ) => ({
            detailId:
              detail.detailId,

            dayNumber:
              sourceDayNumber,

            travelOrder:
              index +
              1,
          }),
        );


      const targetUpdates =
        targetItems.map(
          (
            detail,
            index,
          ) => ({
            detailId:
              detail.detailId,

            dayNumber:
              targetDayNumber,

            travelOrder:
              index +
              1,
          }),
        );


      const movedItemUpdate = {
        detailId:
          item.detailId,

        dayNumber:
          targetDayNumber,

        travelOrder:
          targetItems.length +
          1,
      };


      try {

        console.log(
          '🔥 날짜 이동 시작',
          {
            detailId:
              item.detailId,

            from:
              sourceDayNumber,

            to:
              targetDayNumber,

            platform:
              Platform.OS,
          },
        );


        await Promise.all([
          ...sourceUpdates.map(
            (
              update,
            ) =>
              updateDetail(
                update.detailId,
                {
                  dayNumber:
                    update.dayNumber,

                  travelOrder:
                    update.travelOrder,
                },
              ),
          ),


          ...targetUpdates.map(
            (
              update,
            ) =>
              updateDetail(
                update.detailId,
                {
                  dayNumber:
                    update.dayNumber,

                  travelOrder:
                    update.travelOrder,
                },
              ),
          ),


          updateDetail(
            movedItemUpdate.detailId,
            {
              dayNumber:
                movedItemUpdate.dayNumber,

              travelOrder:
                movedItemUpdate.travelOrder,
            },
          ),
        ]);


        const refreshed =
          await getPlanner(
            planner.plannerId,
          );


        setPlanner(
          refreshed,
        );


        setSelectedDay(
          targetDayIndex,
        );


        console.log(
          '✅ 날짜 이동 완료',
          {
            detailId:
              item.detailId,

            targetDay:
              targetDayNumber,
          },
        );

      } catch (
        error
      ) {

        console.error(
          '🔥 날짜 이동 저장 실패:',
          error,
        );


        await loadPlanner();
      }
    };


  // ===========================================================================
  // Drag 종료
  // ===========================================================================

  const handleDragFinished =
    async (
      reorderedItems:
        PlannerDetail[],
    ) => {

      const draggedItem =
        draggedDetailRef.current;


      const targetDay =
        dropTargetDayRef.current;


      console.log(
        '🔥 drag end',
        {
          draggedDetailId:
            draggedItem?.detailId,

          sourceDay:
            draggedItem?.dayNumber,

          targetDayIndex:
            targetDay,

          selectedDay,

          platform:
            Platform.OS,
        },
      );


      clearDragState();


      if (
        draggedItem &&
        targetDay !==
          null &&
        targetDay !==
          selectedDay
      ) {

        await moveDetailToDay(
          draggedItem,
          targetDay,
        );


        return;
      }


      await saveSameDayOrder(
        reorderedItems,
      );
    };


  // ===========================================================================
  // 장소 검색
  // ===========================================================================

  const [
    pickerOpen,
    setPickerOpen,
  ] =
    useState(
      false,
    );


  const pickPlace =
    async (
      item:
        SearchResult,
    ) => {

      if (
        !plannerId
      ) {

        return;
      }


      const maxOrder =
        currentSchedule.reduce(
          (
            max,
            detail,
          ) =>
            Math.max(
              max,
              detail.travelOrder ??
                0,
            ),
          0,
        );


      await addDetail(
        plannerId,
        {
          placeType:
            item.type,

          placeId:
            item.id,

          customTag:
            TAG_BY_PLACE_TYPE[
              item.type
            ] ??
            '기타',

          dayNumber:
            selectedDay +
            1,

          travelOrder:
            maxOrder +
            1,
        },
      );


      await loadPlanner();


      setPickerOpen(
        false,
      );
    };


  // ===========================================================================
  // 찜 장소 현재 날짜에 추가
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


      const maxOrder =
        currentSchedule.reduce(
          (
            max,
            item,
          ) =>
            Math.max(
              max,
              item.travelOrder ??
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
              selectedDay +
              1,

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
          '찜 장소 타임라인 추가 실패:',
          error,
        );
      }
    };


  // ===========================================================================
  // 삭제
  // ===========================================================================

  const deleteItem =
    async () => {

      if (
        editingIndex ===
          null ||
        editingIndex ===
          -1
      ) {

        return;
      }


      const target =
        currentSchedule[
          editingIndex
        ];


      if (
        !target
      ) {

        return;
      }


      try {

        setSaving(
          true,
        );


        await deleteDetail(
          target.detailId,
        );


        await loadPlanner();


        setEditingIndex(
          null,
        );

      } catch (
        error
      ) {

        console.error(
          '🔥 일정 삭제 실패:',
          error,
        );

      } finally {

        setSaving(
          false,
        );
      }
    };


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
        activeRoute="/planner/schedule/timeline"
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
        activeRoute="/planner/schedule/timeline"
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
        activeRoute="/planner/schedule/timeline"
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
      activeRoute="/planner/schedule/timeline"
        mode="planner"
      flexContent
    >

      <View
        style={
          styles.workspace
        }
      >

        {/* ============================================================= */}
        {/* Timeline */}
        {/* ============================================================= */}

        <ScrollView
          style={
            styles.mainScroll
          }

          contentContainerStyle={
            styles.page
          }

          showsVerticalScrollIndicator={
            false
          }

          scrollEnabled={
            draggingDetailId ===
            null
          }
        >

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


          <View
            style={
              styles.layoutRow
            }

            onTouchMove={(
              event,
            ) => {

              if (
                Platform.OS ===
                'web'
              ) {

                return;
              }


              if (
                draggingDetailId ===
                null
              ) {

                return;
              }


              handleNativeTouchMove(
                event.nativeEvent,
              );
            }}
          >

            <TripSummarySidebar
              days={
                daySummaries
              }

              selectedDay={
                selectedDay
              }

              onSelectDay={
                setSelectedDay
              }

              totalBudget={
                planner.totalBudget ??
                null
              }

              dragActive={
                draggingDetailId !==
                null
              }

              dropTargetDay={
                dropTargetDay
              }

              onDropTargetChange={
                handleDropTargetChange
              }

              onDayMeasured={
                handleDayMeasured
              }
            />


            <View
              style={
                styles.mainColumn
              }
            >

              {/* ======================================================= */}
              {/* Top */}
              {/* ======================================================= */}

          <ScheduleSwitcher />

              <View
                style={
                  styles.topBarRow
                }
              >

                <View
                  style={
                    styles.topBarPill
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


                  <Text
                    style={
                      styles.topBarLabel
                    }

                    numberOfLines={
                      1
                    }
                  >
                    {daySummaries[
                      selectedDay
                    ]?.date ||
                      daySummaries[
                        selectedDay
                      ]?.label}


                    {daySummaries[
                      selectedDay
                    ]?.summary
                      ? `   ${daySummaries[selectedDay]?.summary}`
                      : ''}
                  </Text>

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
/>

              </View>


              {/* ======================================================= */}
              {/* Timeline */}
              {/* ======================================================= */}

              <View
                style={
                  styles.timelineBody
                }
              >

                {currentSchedule.length ===
                  0 && (

                  <Text
                    style={
                      styles.emptyLabel
                    }
                  >
                    이 날의 일정이 아직 없어요
                  </Text>
                )}


                {currentSchedule.length >
                  0 && (

                  <DraggableFlatList
                    data={
                      currentSchedule
                    }

                    keyExtractor={(
                      item,
                    ) =>
                      String(
                        item.detailId,
                      )
                    }

                    scrollEnabled={
                      false
                    }

                    showsVerticalScrollIndicator={
                      false
                    }

                    activationDistance={
                      1
                    }

                    onDragBegin={(
                      index,
                    ) => {

                      const item =
                        currentSchedule[
                          index
                        ];


                      draggedDetailRef.current =
                        item ??
                        null;


                      setDraggingDetailId(
                        item?.detailId ??
                        null,
                      );


                      handleDropTargetChange(
                        null,
                      );
                    }}

                    onDragEnd={({
                      data,
                    }) => {

                      void handleDragFinished(
                        data,
                      );
                    }}

                    renderItem={({
                      item,
                      drag,
                      isActive,
                      getIndex,
                    }: RenderItemParams<PlannerDetail>) => {

                      const index =
                        getIndex() ??
                        0;


                      return (
                        <View
                          style={[
                            styles.timelineRow,

                            isActive &&
                              styles.timelineRowActive,
                          ]}
                        >

                          <Text
                            style={
                              styles.timeLabel
                            }
                          >
                            {item.time ??
                              ''}
                          </Text>


                          <View
                            style={
                              styles.railColumn
                            }
                          >

                            <View
                              style={
                                styles.railDot
                              }
                            />


                            {index <
                              currentSchedule.length -
                                1 && (

                              <View
                                style={
                                  styles.railLine
                                }
                              />
                            )}

                          </View>


                          <Pressable
                            onPressIn={
                              drag
                            }

                            onTouchMove={(
                              event,
                            ) => {

                              if (
                                Platform.OS ===
                                'web'
                              ) {

                                return;
                              }


                              handleNativeTouchMove(
                                event.nativeEvent,
                              );
                            }}

                            style={({
                              pressed,
                            }) => [
                              styles.draggableCardWrap,

                              pressed &&
                                styles.draggableCardPressed,

                              isActive &&
                                styles.draggableCardActive,
                            ]}
                          >

                            <TimelineCard
                              style={
                                styles.timelineCard
                              }

                              height={
                                ITEM_HEIGHT
                              }

                              photoColor={
                                Colors.placeholder
                              }

                              imageUrl={
                                item.imageUrl
                              }

                              tag={
                                (
                                  (
                                    item.customTag as
                                      | TimelineTag
                                      | null
                                      | undefined
                                  ) &&
                                  [
                                    '교통',
                                    '식당',
                                    '숙소',
                                    '관광',
                                    '기타',
                                  ].includes(
                                    item.customTag as
                                      TimelineTag,
                                  )
                                    ? (
                                        item.customTag as
                                          TimelineTag
                                      )
                                    : undefined
                                ) ??
                                TAG_BY_PLACE_TYPE[
                                  item.placeType ??
                                    ''
                                ] ??
                                '기타'
                              }

                              title={
                                item.placeName ??
                                ''
                              }

                              location={
                                item.placeAddress ??
                                undefined
                              }

                              duration={
                                item.duration ??
                                undefined
                              }

                              price={
                                item.price ??
                                undefined
                              }

                              currency={
                                item.currency ??
                                '₩'
                              }

                              onMorePress={() =>
                                openEditItemForm(
                                  index,
                                )
                              }
                            />

                          </Pressable>

                        </View>
                      );
                    }}
                  />
                )}

              </View>


              {/* ======================================================= */}
              {/* Bottom */}
              {/* ======================================================= */}

              <View
                style={
                  styles.actionsRow
                }
              >

                <Pressable
                  style={
                    styles.addDayButton
                  }

                  onPress={
                    openNewItemForm
                  }
                >

                  <Text
                    style={
                      styles.addDayLabel
                    }
                  >
                    + 일정 추가
                  </Text>

                </Pressable>


                <Pressable
                  style={
                    styles.addDayButton
                  }

                  onPress={() =>
                    setPickerOpen(
                      true,
                    )
                  }
                >

                  <Text
                    style={
                      styles.addDayLabel
                    }
                  >
                    + 장소 검색해서 추가
                  </Text>

                </Pressable>


                <View
                  style={
                    styles.actionsSpacer
                  }
                />


                <View
                  style={
                    styles.expenseSummary
                  }
                >

                  <Text
                    style={
                      styles.expenseSummaryLabel
                    }
                  >
                    예상 지출 금액 :
                  </Text>


                  {Object.keys(
                    expenseTotals,
                  ).length ===
                  0 ? (

                    <Text
                      style={
                        styles.expenseSummaryValue
                      }
                    >
                      ₩ 0
                    </Text>

                  ) : (

                    Object.entries(
                      expenseTotals,
                    ).map(
                      ([
                        currency,
                        amount,
                      ]) => (

                        <Text
                          key={
                            currency
                          }

                          style={
                            styles.expenseSummaryValue
                          }
                        >
                          {currency}{' '}
                          {amount.toLocaleString()}
                        </Text>
                      ),
                    )
                  )}

                </View>

              </View>

            </View>

          </View>

        </ScrollView>


        {/* ============================================================= */}
        {/* Wishlist panel */}
        {/* ============================================================= */}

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


        {/* ============================================================= */}
        {/* Map panel */}
        {/* ============================================================= */}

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


      {/* ================================================================= */}
      {/* 장소 검색 */}
      {/* ================================================================= */}

      {pickerOpen && (

        <PlaceSearchModal
          onClose={() =>
            setPickerOpen(
              false,
            )
          }

          onPick={
            pickPlace
          }
        />
      )}


      {/* ================================================================= */}
      {/* 일정 추가 / 수정 */}
      {/* ================================================================= */}

      {editingIndex !==
        null && (

        <>

          <Pressable
            style={
              styles.editBackdrop
            }

            onPress={() =>
              setEditingIndex(
                null,
              )
            }
          />


          <View
            style={
              styles.editPanel
            }
          >

            <ScrollView
              style={
                styles.editPanelScroll
              }

              contentContainerStyle={
                styles.editPanelContent
              }

              showsVerticalScrollIndicator={
                false
              }

              keyboardShouldPersistTaps="handled"
            >

              <Text
                style={
                  styles.editTitle
                }
              >
                {editingIndex ===
                -1
                  ? '일정 추가'
                  : '일정 수정'}
              </Text>


              {/* 사진 */}

              <Text
                style={
                  styles.editLabel
                }
              >
                사진
              </Text>


              {imagePreviewUrl ? (

                <Image
                  source={{
                    uri:
                      imagePreviewUrl,
                  }}

                  style={
                    styles.imagePreview
                  }

                  resizeMode="cover"
                />

              ) : (

                <View
                  style={
                    styles.imagePlaceholder
                  }
                >

                  <Text
                    style={
                      styles.imagePlaceholderText
                    }
                  >
                    등록된 사진이 없어요
                  </Text>

                </View>
              )}


              <Pressable
                style={({
                  pressed,
                }) => [
                  styles.imageButton,

                  pressed &&
                    styles.imageButtonPressed,

                  imageUploading &&
                    styles.imageButtonDisabled,
                ]}

                onPress={
                  pickImage
                }

                disabled={
                  imageUploading
                }
              >

                <Text
                  style={
                    styles.imageButtonText
                  }
                >
                  {imageUploading
                    ? '사진 업로드 중...'
                    : imagePreviewUrl
                      ? '사진 변경'
                      : '+ 사진 추가'}
                </Text>

              </Pressable>


              {!!imageUploadError && (

                <Text
                  style={
                    styles.imageErrorText
                  }
                >
                  {imageUploadError}
                </Text>
              )}


              {/* 제목 */}

              <Text
                style={
                  styles.editLabel
                }
              >
                제목
              </Text>


              <TextInput
                value={
                  form.title
                }

                onChangeText={(
                  value,
                ) =>
                  setForm(
                    (
                      current,
                    ) => ({
                      ...current,

                      title:
                        value,
                    }),
                  )
                }

                placeholder="예: 해운대 라멘 맛집"

                placeholderTextColor={
                  Colors.primaryMuted
                }

                editable={
                  !isDatabasePlace
                }

                style={[
                  styles.editInput,

                  isDatabasePlace &&
                    styles.editInputLocked,
                ]}
              />


              {/* 장소 */}

              <Text
                style={
                  styles.editLabel
                }
              >
                장소
              </Text>


              <TextInput
                value={
                  form.location
                }

                onChangeText={(
                  value,
                ) =>
                  setForm(
                    (
                      current,
                    ) => ({
                      ...current,

                      location:
                        value,
                    }),
                  )
                }

                placeholder="예: 부산 해운대구"

                placeholderTextColor={
                  Colors.primaryMuted
                }

                editable={
                  !isDatabasePlace
                }

                style={[
                  styles.editInput,

                  isDatabasePlace &&
                    styles.editInputLocked,
                ]}
              />


              {/* 시간 */}

              <Text
                style={
                  styles.editLabel
                }
              >
                시작 시간
              </Text>


              <TextInput
                value={
                  form.time
                }

                onChangeText={(
                  value,
                ) =>
                  setForm(
                    (
                      current,
                    ) => ({
                      ...current,

                      time:
                        value,
                    }),
                  )
                }

                placeholder="예: 09:00"

                placeholderTextColor={
                  Colors.primaryMuted
                }

                style={
                  styles.editInput
                }
              />


              <View
                style={
                  styles.twoColumnRow
                }
              >

                <View
                  style={
                    styles.twoColumnItem
                  }
                >

                  <Text
                    style={
                      styles.editLabel
                    }
                  >
                    소요 시간
                  </Text>


                  <TextInput
                    value={
                      form.duration
                    }

                    onChangeText={(
                      value,
                    ) =>
                      setForm(
                        (
                          current,
                        ) => ({
                          ...current,

                          duration:
                            value,
                        }),
                      )
                    }

                    placeholder="예: 1시간"

                    placeholderTextColor={
                      Colors.primaryMuted
                    }

                    style={
                      styles.editInput
                    }
                  />

                </View>


                <View
                  style={
                    styles.twoColumnItem
                  }
                >

                  <Text
                    style={
                      styles.editLabel
                    }
                  >
                    가격
                  </Text>


                  <TextInput
                    value={
                      form.price
                    }

                    onChangeText={(
                      value,
                    ) =>
                      setForm(
                        (
                          current,
                        ) => ({
                          ...current,

                          price:
                            value,
                        }),
                      )
                    }

                    placeholder="예: 10,000"

                    placeholderTextColor={
                      Colors.primaryMuted
                    }

                    style={
                      styles.editInput
                    }
                  />

                </View>

              </View>


              {/* 태그 */}

              <Text
                style={
                  styles.editLabel
                }
              >
                태그
              </Text>


              <View
                style={
                  styles.tagRow
                }
              >

                {TAGS.map(
                  (
                    tag,
                  ) => (

                    <Pressable
                      key={
                        tag
                      }

                      onPress={() =>
                        setForm(
                          (
                            current,
                          ) => ({
                            ...current,

                            tag:
                              current.tag ===
                              tag
                                ? undefined
                                : tag,
                          }),
                        )
                      }

                      style={[
                        styles.tagChip,

                        form.tag ===
                          tag &&
                          styles.tagChipSelected,
                      ]}
                    >

                      <Text
                        style={[
                          styles.tagChipText,

                          form.tag ===
                            tag &&
                            styles.tagChipTextSelected,
                        ]}
                      >
                        {tag}
                      </Text>

                    </Pressable>
                  ),
                )}

              </View>


              {/* Buttons */}

              <View
                style={
                  styles.editActionRow
                }
              >

                {editingIndex !==
                  -1 && (

                  <Pressable
                    style={
                      styles.deleteButton
                    }

                    onPress={
                      deleteItem
                    }

                    disabled={
                      saving ||
                      imageUploading
                    }
                  >

                    <Text
                      style={
                        styles.deleteButtonText
                      }
                    >
                      삭제
                    </Text>

                  </Pressable>
                )}


                <Pressable
                  style={
                    styles.cancelButton
                  }

                  onPress={() =>
                    setEditingIndex(
                      null,
                    )
                  }

                  disabled={
                    saving
                  }
                >

                  <Text
                    style={
                      styles.cancelButtonText
                    }
                  >
                    취소
                  </Text>

                </Pressable>


                <Pressable
                  style={[
                    styles.saveButton,

                    (
                      saving ||
                      imageUploading
                    ) &&
                      styles.saveButtonDisabled,
                  ]}

                  onPress={
                    saveForm
                  }

                  disabled={
                    saving ||
                    imageUploading
                  }
                >

                  <Text
                    style={
                      styles.saveButtonText
                    }
                  >
                    {saving
                      ? '저장 중...'
                      : imageUploading
                        ? '사진 업로드 중...'
                        : '저장'}
                  </Text>

                </Pressable>

              </View>

            </ScrollView>

          </View>

        </>
      )}

    </AppShell>
  );
}


// =============================================================================
// Styles
// =============================================================================

const styles = {

  workspace: {
    flex:
      1,

    flexDirection:
      'row' as const,

    minWidth:
      0,

    gap:
      16,

    paddingRight:
      16,
  },


  mainScroll: {
    flex:
      1,

    minWidth:
      0,
  },


  // =========================================================================
  // Side panel
  // =========================================================================

  sidePanelWrap: {
    flexShrink:
      0,

    paddingTop:
      48,

    paddingBottom:
      32,
  },


  wishlistSidePanelWrap: {
    width:
      320,
  },


  mapSidePanelWrap: {
    width:
      360,
  },


  page: {
    paddingTop:
      48,

    paddingLeft:
      48,

    paddingRight:
      32,

    paddingBottom:
      32,

    gap:
      24,

    minHeight:
      '100%' as const,
  },


  headerBlock: {
    gap:
      8,
  },


  tripTitle: {
    fontFamily:
      FontFamily.logo,

    fontSize:
      30,

    color:
      Colors.primary,
  },


  tripDate: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      17,

    color:
      Colors.primary,
  },


  layoutRow: {
    flexDirection:
      'row' as const,

    gap:
      20,

    alignItems:
      'flex-start' as const,
  },


  mainColumn: {
    flex:
      1,

    minWidth:
      0,

    gap:
      20,
  },


  topBarRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,

    gap:
      10,

    zIndex:
      1000,

    elevation:
      1000,
  },


  topBarPill: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      10,

    alignSelf:
      'flex-start' as const,

    flexShrink:
      1,

    backgroundColor:
      Colors.white,

    borderRadius:
      20,

    paddingVertical:
      6,

    paddingHorizontal:
      14,

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.08)',

    boxShadow:
      '0px 2px 8px rgba(0, 31, 97, 0.05)',
  },


  switcherWrap: {
    position:
      'relative' as const,

    zIndex:
      1001,

    elevation:
      1001,
  },


  topBarLabel: {
    flexShrink:
      1,

    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.primary,
  },


  timelineBody: {
    gap:
      26,

    zIndex:
      1,
  },


  timelineRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    minHeight:
      ITEM_HEIGHT,

    marginBottom:
      26,
  },


  timelineRowActive: {
    opacity:
      0.96,
  },


  draggableCardWrap: {
    flex:
      1,

    minWidth:
      0,

    cursor:
      'grab' as any,
  },


  draggableCardPressed: {
    opacity:
      0.98,
  },


  draggableCardActive: {
    cursor:
      'grabbing' as any,

    transform: [
      {
        scale:
          1.01,
      },
    ],

    zIndex:
      100,

    elevation:
      100,
  },


  timeLabel: {
    width:
      48,

    fontFamily:
      FontFamily.regular,

    fontSize:
      12,

    color:
      Colors.primaryMuted,

    textAlign:
      'right' as const,
  },


  railColumn: {
    width:
      40,

    alignSelf:
      'stretch' as const,

    alignItems:
      'center' as const,
  },


  railDot: {
    width:
      10,

    height:
      10,

    marginTop:
      4,

    borderRadius:
      5,

    backgroundColor:
      Colors.primary,

    borderWidth:
      2,

    borderColor:
      Colors.white,
  },


  railLine: {
    width:
      1,

    flex:
      1,

    backgroundColor:
      Colors.primaryMuted,
  },


  timelineCard: {
    flex:
      1,
  },


  actionsRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'flex-end' as const,

    gap:
      10,
  },


  actionsSpacer: {
    flex:
      1,
  },


  addDayButton: {
    height:
      33,

    paddingHorizontal:
      18,

    borderRadius:
      16,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  addDayLabel: {
    fontFamily:
      FontFamily.light,

    fontSize:
      13,

    color:
      Colors.primary,
  },


  expenseSummary: {
    alignItems:
      'flex-end' as const,

    gap:
      2,
  },


  expenseSummaryLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primaryMuted,
  },


  expenseSummaryValue: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      14,

    color:
      Colors.primary,
  },


  emptyLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      15,

    color:
      Colors.primaryMuted,

    paddingVertical:
      16,

    paddingHorizontal:
      8,
  },


  // =========================================================================
  // Edit
  // =========================================================================

  editBackdrop: {
    position:
      'absolute' as const,

    top:
      0,

    left:
      0,

    right:
      0,

    bottom:
      0,

    backgroundColor:
      'rgba(0, 31, 97, 0.3)',

    zIndex:
      2000,
  },


  editPanel: {
    position:
      'absolute' as const,

    top:
      '6%' as const,

    left:
      '50%' as const,

    transform: [
      {
        translateX:
          -200,
      },
    ],

    width:
      400,

    maxHeight:
      '88%' as const,

    zIndex:
      2001,

    backgroundColor:
      Colors.white,

    borderRadius:
      16,

    padding:
      20,

    boxShadow:
      '0px 12px 30px rgba(0, 31, 97, 0.25)',
  },


  editPanelScroll: {
    flexGrow:
      0,
  },


  editPanelContent: {
    paddingBottom:
      2,
  },


  editTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      17,

    color:
      Colors.primary,

    marginBottom:
      14,
  },


  editLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primaryMuted,

    marginTop:
      10,

    marginBottom:
      4,
  },


  editInput: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      Colors.primary,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    borderRadius:
      8,

    height:
      36,

    paddingHorizontal:
      10,

    outlineStyle:
      'none' as any,
  },


  editInputLocked: {
    backgroundColor:
      '#F3F4F6',

    opacity:
      0.65,
  },


  imagePreview: {
    width:
      '100%' as const,

    height:
      140,

    borderRadius:
      10,

    backgroundColor:
      Colors.placeholder,
  },


  imagePlaceholder: {
    width:
      '100%' as const,

    height:
      100,

    borderRadius:
      10,

    backgroundColor:
      Colors.placeholder,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  imagePlaceholderText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primaryMuted,
  },


  imageButton: {
    alignSelf:
      'flex-start' as const,

    marginTop:
      8,

    height:
      32,

    paddingHorizontal:
      14,

    borderRadius:
      16,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    backgroundColor:
      Colors.white,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  imageButtonPressed: {
    backgroundColor:
      '#EAF2FF',
  },


  imageButtonDisabled: {
    opacity:
      0.5,
  },


  imageButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      12,

    color:
      Colors.primary,
  },


  imageErrorText: {
    marginTop:
      6,

    fontFamily:
      FontFamily.regular,

    fontSize:
      12,

    color:
      '#C0392B',
  },


  twoColumnRow: {
    flexDirection:
      'row' as const,

    gap:
      10,
  },


  twoColumnItem: {
    flex:
      1,
  },


  tagRow: {
    flexDirection:
      'row' as const,

    flexWrap:
      'wrap' as const,

    gap:
      8,
  },


  tagChip: {
    borderRadius:
      14,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    paddingHorizontal:
      12,

    height:
      28,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  tagChipSelected: {
    backgroundColor:
      '#EAF2FF',

    borderColor:
      Colors.primary,
  },


  tagChipText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primaryMuted,
  },


  tagChipTextSelected: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },


  editActionRow: {
    flexDirection:
      'row' as const,

    gap:
      8,

    marginTop:
      16,
  },


  saveButton: {
    flex:
      1,

    backgroundColor:
      Colors.primary,

    borderRadius:
      8,

    height:
      38,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  saveButtonDisabled: {
    opacity:
      0.5,
  },


  saveButtonText: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      14,

    color:
      Colors.white,
  },


  cancelButton: {
    flex:
      1,

    backgroundColor:
      '#F0F2F6',

    borderRadius:
      8,

    height:
      38,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  cancelButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.primary,
  },


  deleteButton: {
    flex:
      1,

    backgroundColor:
      '#FDECEC',

    borderRadius:
      8,

    height:
      38,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  deleteButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      '#C0392B',
  },
};