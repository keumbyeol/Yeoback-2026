import { ScheduleSwitcher } from '@/features/planner/schedule/components/ScheduleSwitcher';
import {
  useFocusEffect,
  useRouter,
} from 'expo-router';

import { NoActivePlanner } from '@/features/planner/schedule/components/NoActivePlanner';

import DraggableFlatList, {
  type RenderItemParams,
} from 'react-native-draggable-flatlist';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  addDetail,
  deleteDetail,
  getPlanner,
  updateDetail,
  updateNote,
  type PlannerDetail,
  type PlannerWithDetails,
} from '@/api/planner';

import { AppShell } from '@/common/components/layout/AppShell';
import { ListButton } from '@/features/planner/tool/components/ListButton';
import { MapPlacePanel } from '@/features/planner/map/components/MapPlacePanel';
import { WishlistPanel } from '@/features/planner/schedule/components/WishlistPanel';
import NoteCard from '@/features/planner/schedule/components/NoteCard';
import { TripSwitcher } from '@/features/planner/tool/components/TripSwitcher';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';

import {
  addPlannerChangeListener,
} from '@/services/websocket';

import type {
  WishItem,
} from '@/api/wishlist';


const TAG_BY_PLACE_TYPE: Record<
  string,
  '숙소' | '식당' | '관광' | '기타' | undefined
> = {
  PLACE: '관광',
  RESTAURANT: '식당',
  ACCOMMODATION: '숙소',
};


/** "2026-07-11" -> "2026.07.11" */
const dot = (
  iso?: string | null,
) =>
  iso
    ? iso.replaceAll('-', '.')
    : '';


type TextBlock = {
  id: string;
  type: 'text';
  content: string;
};


type DetailBlock = {
  id: string;
  type: 'detail';
  detailId: number;
  hidden?: boolean;
};


type DateBlock = {
  id: string;
  type: 'date';
  dayNumber: number;
};


type NoteBlock =
  | TextBlock
  | DetailBlock
  | DateBlock;


type NoteRow =
  | {
      type: 'text';
      text: TextBlock;
    }
  | {
      type: 'detail';
      detail: DetailBlock;
      text?: TextBlock;
    }
  | {
      type: 'date';
      date: DateBlock;
    };


type SlashMode =
  | 'root'
  | 'detail'
  | 'date';


type TripDay = {
  dayNumber: number;
  iso: string;
  label: string;
};


const makeBlockId = () =>
  `note-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;


const createTextBlock = (
  content = '',
): TextBlock => ({
  id: makeBlockId(),
  type: 'text',
  content,
});


const createDetailBlock = (
  detailId: number,
): DetailBlock => ({
  id: makeBlockId(),
  type: 'detail',
  detailId,
  hidden: false,
});


const createDateBlock = (
  dayNumber: number,
): DateBlock => ({
  id: makeBlockId(),
  type: 'date',
  dayNumber,
});


const isRecord = (
  value: unknown,
): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value);


const parseIsoDate = (
  iso: string,
) => {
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
    month - 1,
    day,
  );
};


const toIsoDate = (
  date: Date,
) => {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, '0');

  const day =
    String(
      date.getDate(),
    ).padStart(2, '0');

  return `${year}-${month}-${day}`;
};


const formatDateBlockLabel = (
  startDate: string,
  dayNumber: number,
) => {
  const date =
    parseIsoDate(
      startDate,
    );

  date.setDate(
    date.getDate() +
      dayNumber -
      1,
  );

  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};


const buildTripDays = (
  startDate: string,
  endDate: string,
): TripDay[] => {
  const start =
    parseIsoDate(
      startDate,
    );

  const end =
    parseIsoDate(
      endDate,
    );

  const result: TripDay[] =
    [];

  const cursor =
    new Date(start);

  let dayNumber = 1;

  while (
    cursor.getTime() <=
    end.getTime()
  ) {
    result.push({
      dayNumber,
      iso:
        toIsoDate(
          cursor,
        ),
      label:
        `${cursor.getMonth() + 1}월 ${cursor.getDate()}일`,
    });

    cursor.setDate(
      cursor.getDate() + 1,
    );

    dayNumber += 1;
  }

  return result;
};


const parseNoteContent = (
  raw?: string | null,
): NoteBlock[] => {
  if (
    !raw ||
    raw.trim() === '' ||
    raw.trim() === '[]'
  ) {
    return [
      createTextBlock(),
    ];
  }

  try {
    const parsed: unknown =
      JSON.parse(raw);

    if (
      !Array.isArray(
        parsed,
      )
    ) {
      return [
        createTextBlock(
          raw,
        ),
      ];
    }

    const blocks:
      NoteBlock[] = [];

    parsed.forEach(
      (item) => {
        if (
          !isRecord(
            item,
          )
        ) {
          return;
        }

        const rawId =
          item.id;

        const id =
          typeof rawId ===
            'string' &&
          rawId.length > 0
            ? rawId
            : makeBlockId();

        if (
          item.type ===
          'text'
        ) {
          blocks.push({
            id,
            type: 'text',
            content:
              typeof item.content ===
              'string'
                ? item.content
                : '',
          });

          return;
        }

        if (
          item.type ===
          'detail'
        ) {
          const detailId =
            Number(
              item.detailId,
            );

          if (
            Number.isFinite(
              detailId,
            )
          ) {
            blocks.push({
              id,
              type: 'detail',
              detailId,
              hidden:
                item.hidden ===
                true,
            });
          }

          return;
        }

        if (
          item.type ===
          'date'
        ) {
          const dayNumber =
            Number(
              item.dayNumber,
            );

          if (
            Number.isInteger(
              dayNumber,
            ) &&
            dayNumber > 0
          ) {
            blocks.push({
              id,
              type: 'date',
              dayNumber,
            });
          }
        }
      },
    );

    return blocks.length >
      0
      ? blocks
      : [
          createTextBlock(),
        ];

  } catch {
    return [
      createTextBlock(
        raw,
      ),
    ];
  }
};


/**
 * Timeline / Data의 TravelDetail과
 * NoteCard를 맞춘다.
 *
 * 기존 블록 위치는 유지하고,
 * 새로 생긴 detail만 마지막에 추가한다.
 */
const syncDetailBlocks = (
  sourceBlocks:
    NoteBlock[],
  details:
    PlannerDetail[],
): NoteBlock[] => {

  const validDetailIds =
    new Set(
      details.map(
        (detail) =>
          detail.detailId,
      ),
    );

  const filtered =
    sourceBlocks.filter(
      (block) =>
        block.type !==
          'detail' ||
        validDetailIds.has(
          block.detailId,
        ),
    );

  const existingDetailIds =
    new Set(
      filtered
        .filter(
          (
            block,
          ): block is DetailBlock =>
            block.type ===
            'detail',
        )
        .map(
          (block) =>
            block.detailId,
        ),
    );

  const next:
    NoteBlock[] = [
      ...filtered,
    ];

  details.forEach(
    (detail) => {
      if (
        existingDetailIds.has(
          detail.detailId,
        )
      ) {
        return;
      }

      next.push(
        createDetailBlock(
          detail.detailId,
        ),
      );

      next.push(
        createTextBlock(),
      );

      existingDetailIds.add(
        detail.detailId,
      );
    },
  );

  if (
    next.length === 0 ||
    next[
      next.length - 1
    ]?.type !== 'text'
  ) {
    next.push(
      createTextBlock(),
    );
  }

  return next;
};


const buildRows = (
  blocks: NoteBlock[],
): NoteRow[] => {
  const rows:
    NoteRow[] = [];

  let index = 0;

  while (
    index <
    blocks.length
  ) {
    const block =
      blocks[index];

    if (
      block.type ===
      'date'
    ) {
      rows.push({
        type: 'date',
        date: block,
      });

      index += 1;
      continue;
    }

    if (
      block.type ===
      'detail'
    ) {
      const next =
        blocks[
          index + 1
        ];

      if (
        block.hidden
      ) {
        index +=
          next?.type ===
          'text'
            ? 2
            : 1;

        continue;
      }

      if (
        next?.type ===
        'text'
      ) {
        rows.push({
          type: 'detail',
          detail: block,
          text: next,
        });

        index += 2;
        continue;
      }

      rows.push({
        type: 'detail',
        detail: block,
      });

      index += 1;
      continue;
    }

    rows.push({
      type: 'text',
      text: block,
    });

    index += 1;
  }

  return rows;
};


const rowsToBlocks = (
  sourceRows:
    NoteRow[],
  originalBlocks:
    NoteBlock[],
): NoteBlock[] => {

  const visibleBlocks:
    NoteBlock[] = [];

  sourceRows.forEach(
    (row) => {
      if (
        row.type ===
        'date'
      ) {
        visibleBlocks.push(
          row.date,
        );

        return;
      }

      if (
        row.type ===
        'text'
      ) {
        visibleBlocks.push(
          row.text,
        );

        return;
      }

      visibleBlocks.push(
        row.detail,
      );

      if (
        row.text
      ) {
        visibleBlocks.push(
          row.text,
        );
      } else {
        visibleBlocks.push(
          createTextBlock(),
        );
      }
    },
  );

  /*
   * 숨긴 detail은 draggable row에서 빠지므로
   * noteContent에서 유실되지 않게 유지한다.
   */
  const hiddenChunks:
    NoteBlock[] = [];

  for (
    let index = 0;
    index <
    originalBlocks.length;
    index += 1
  ) {
    const block =
      originalBlocks[
        index
      ];

    if (
      block.type ===
        'detail' &&
      block.hidden
    ) {
      hiddenChunks.push(
        block,
      );

      const next =
        originalBlocks[
          index + 1
        ];

      if (
        next?.type ===
        'text'
      ) {
        hiddenChunks.push(
          next,
        );

        index += 1;
      }
    }
  }

  const next = [
    ...visibleBlocks,
    ...hiddenChunks,
  ];

  if (
    next.length === 0 ||
    next[
      next.length - 1
    ]?.type !== 'text'
  ) {
    next.push(
      createTextBlock(),
    );
  }

  return next;
};


const getRowKey = (
  row: NoteRow,
) => {
  if (
    row.type ===
    'date'
  ) {
    return `date-${row.date.id}`;
  }

  if (
    row.type ===
    'text'
  ) {
    return `text-${row.text.id}`;
  }

  return `detail-${row.detail.id}`;
};


/**
 * 각 detail이 위에서 가장 가까운
 * DateBlock의 dayNumber를 상속한다.
 */
const buildInheritedDayMap = (
  blocks: NoteBlock[],
) => {
  const result =
    new Map<
      number,
      number
    >();

  let currentDayNumber:
    | number
    | null = null;

  blocks.forEach(
    (block) => {
      if (
        block.type ===
        'date'
      ) {
        currentDayNumber =
          block.dayNumber;

        return;
      }

      if (
        block.type ===
          'detail' &&
        currentDayNumber !==
          null
      ) {
        result.set(
          block.detailId,
          currentDayNumber,
        );
      }
    },
  );

  return result;
};


const getEffectiveDayNumber = (
  detail: PlannerDetail,
  inheritedDayMap:
    Map<
      number,
      number
    >,
) => {
  return (
    inheritedDayMap.get(
      detail.detailId,
    ) ??
    detail.dayNumber
  );
};


const makeUpdatePayload = (
  detail: PlannerDetail,
  dayNumber: number,
) => ({
  dayNumber,

  travelOrder:
    detail.travelOrder,

  customTitle:
    detail.placeId == null
      ? detail.placeName ??
        undefined
      : undefined,

  customLocation:
    detail.placeId == null
      ? detail.placeAddress ??
        undefined
      : undefined,

  customTag:
    detail.customTag ??
    undefined,

  duration:
    detail.duration ??
    undefined,

  time:
    detail.time ??
    undefined,

  price:
    detail.price ??
    undefined,

  currency:
    detail.currency ??
    undefined,

  memo:
    detail.memo ??
    undefined,
});


export default function NoteScreen() {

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
    blocks,
    setBlocks,
  ] =
    useState<
      NoteBlock[]
    >([]);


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
    saveState,
    setSaveState,
  ] =
    useState<
      | 'idle'
      | 'saving'
      | 'saved'
      | 'error'
    >(
      'idle',
    );


  const [
    slashBlockId,
    setSlashBlockId,
  ] =
    useState<
      string | null
    >(
      null,
    );


  const [
    showHiddenDetails,
    setShowHiddenDetails,
  ] =
    useState(
      false,
    );


  const [
    slashMode,
    setSlashMode,
  ] =
    useState<SlashMode>(
      'root',
    );


  /**
   * 처음 서버 데이터를 Note state로 넣는 동안
   * 자동저장이 실행되지 않도록 막음.
   */
  const hydratedRef =
    useRef(
      false,
    );


  /**
   * 중요.
   *
   * 외부 Timeline / Data에서 날짜가 바뀌고
   * Note에 들어왔을 때 예전 DateBlock 구조가
   * 최신 TravelDetail.dayNumber를 덮어쓰면 안 된다.
   *
   * 따라서 Note에서 사용자가 실제로 구조를 수정했을 때만
   * dayNumber 동기화를 허용한다.
   */
  const daySyncRequestedRef =
    useRef(
      false,
    );


  const syncingDetailIdsRef =
    useRef<
      Set<number>
    >(
      new Set(),
    );


  /**
   * 로컬 Note 변경이 아직 서버에 저장되기 전인지 추적한다.
   * 다른 사용자의 NOTE_CHANGED를 받더라도
   * 내가 입력 중이면 서버 데이터로 덮어쓰지 않는다.
   */
  const localNoteDirtyRef =
    useRef(
      false,
    );


  /**
   * 현재 Note 자동 저장 요청이 진행 중인지 추적한다.
   */
  const noteSavingRef =
    useRef(
      false,
    );


  /**
   * 서버에서 받은 Note를 state에 넣을 때
   * 다시 자동 저장이 발생하지 않도록 막는다.
   */
  const applyingRemoteNoteRef =
    useRef(
      false,
    );


  /**
   * NOTE_CHANGED가 내가 입력/저장 중일 때 도착하면
   * 이벤트를 버리지 않고 저장 완료 뒤 다시 조회하도록 보류한다.
   */
  const pendingRemoteNoteRef =
    useRef(
      false,
    );


  /**
   * 이 클라이언트가 updateNote()를 호출해서 발생한
   * NOTE_CHANGED 한 번은 자기 화면에서 다시 조회하지 않는다.
   */
  const ownNoteChangeExpectedRef =
    useRef(
      false,
    );


  useEffect(() => {

    setSidePanel(
      null,
    );

  }, [
    plannerId,
  ]);


  // ===========================================================================
  // 화면 Focus 시 최신 Planner 재조회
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


        const loadPlanner =
          async () => {

            if (
              !plannerId
            ) {
              setPlanner(
                null,
              );

              setBlocks(
                [],
              );

              hydratedRef.current =
                false;

              daySyncRequestedRef.current =
                false;

              setLoading(
                false,
              );

              return;
            }


            setLoading(
              true,
            );

            setLoadError(
              '',
            );

            setSaveState(
              'idle',
            );


            /*
             * 외부 최신 데이터 로드 중에는
             * Note -> TravelDetail 날짜 동기화 금지.
             */
            hydratedRef.current =
              false;

            daySyncRequestedRef.current =
              false;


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


              const parsedBlocks =
                parseNoteContent(
                  data.noteContent,
                );


              const syncedBlocks =
                syncDetailBlocks(
                  parsedBlocks,
                  data.details,
                );


              setPlanner(
                data,
              );


              applyingRemoteNoteRef.current =
                true;


              setBlocks(
                syncedBlocks,
              );


              localNoteDirtyRef.current =
                false;


              /*
               * state hydration이 끝난 다음부터만
               * note auto-save 허용.
               */
              setTimeout(
                () => {
                  if (
                    !cancelled
                  ) {
                    hydratedRef.current =
                      true;

                    applyingRemoteNoteRef.current =
                      false;
                  }
                },
                0,
              );

            } catch (
              error
            ) {

              console.error(
                'Note planner 조회 실패:',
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


        void loadPlanner();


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
  // 실시간 Note 동기화
  // ===========================================================================

  const refreshRemoteNote =
    useCallback(
      async () => {

        if (
          !plannerId
        ) {
          return;
        }


        try {

          console.log(
            '[Note] 원격 Note 조회',
          );


          const data =
            await getPlanner(
              plannerId,
            );


          /*
           * 조회하는 사이 로컬 편집이 다시 시작됐다면
           * 덮어쓰지 않고 다음 저장 완료 뒤 재조회한다.
           */
          if (
            localNoteDirtyRef.current ||
            noteSavingRef.current
          ) {
            pendingRemoteNoteRef.current =
              true;

            return;
          }


          const parsedBlocks =
            parseNoteContent(
              data.noteContent,
            );


          const syncedBlocks =
            syncDetailBlocks(
              parsedBlocks,
              data.details,
            );


          applyingRemoteNoteRef.current =
            true;


          setPlanner(
            data,
          );


          setBlocks(
            syncedBlocks,
          );


          console.log(
            '[Note] 원격 Note 반영',
          );


          /*
           * setBlocks() 뒤 React effect가 실행될 때까지
           * remote 적용 상태를 유지해서 원격 데이터를 다시 저장하는
           * ping-pong 루프를 막는다.
           */
          setTimeout(
            () => {
              applyingRemoteNoteRef.current =
                false;
            },
            100,
          );

        } catch (
          error
        ) {

          console.error(
            'Note 실시간 동기화 실패:',
            error,
          );
        }
      },
      [
        plannerId,
      ],
    );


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
            'NOTE_CHANGED'
          ) {
            return;
          }


          console.log(
            '[Note] NOTE_CHANGED 수신',
          );


          /*
           * 내가 방금 updateNote()해서 서버가 보낸 이벤트라면
           * 이미 내 화면에는 같은 내용이 있으므로 다시 조회하지 않는다.
           */
          if (
            ownNoteChangeExpectedRef.current
          ) {
            ownNoteChangeExpectedRef.current =
              false;

            console.log(
              '[Note] 자기 NOTE_CHANGED 무시',
            );

            return;
          }


          /*
           * 다른 사용자의 변경이 로컬 입력/저장 중에 도착하면
           * 현재 입력을 덮지 않고 저장 완료 뒤 한 번만 다시 조회한다.
           */
          if (
            localNoteDirtyRef.current ||
            noteSavingRef.current
          ) {
            pendingRemoteNoteRef.current =
              true;

            console.log(
              '[Note] 원격 NOTE_CHANGED 보류',
            );

            return;
          }


          void refreshRemoteNote();
        },
      );


    return () => {
      unsubscribe();
    };

  }, [
    plannerId,
    plannerIdReady,
    refreshRemoteNote,
  ]);


  // ===========================================================================
  // planner.details 변경 시 새 detail block 동기화
  // ===========================================================================

  useEffect(() => {

    if (
      !planner ||
      !hydratedRef.current
    ) {
      return;
    }


    setBlocks(
      (current) =>
        syncDetailBlocks(
          current,
          planner.details,
        ),
    );

  }, [
    planner,
  ]);


  // ===========================================================================
  // Note JSON 자동저장
  // ===========================================================================

  useEffect(() => {

    if (
      !plannerIdReady ||
      !plannerId ||
      loading ||
      !hydratedRef.current
    ) {
      return;
    }


    if (
      applyingRemoteNoteRef.current
    ) {
      return;
    }


    localNoteDirtyRef.current =
      true;


    const timer =
      setTimeout(
        () => {

          const save =
            async () => {

              try {

                noteSavingRef.current =
                  true;


                setSaveState(
                  'saving',
                );


                /*
                 * 이 저장으로 서버가 NOTE_CHANGED를 broadcast하므로
                 * 수신되는 한 번의 이벤트를 자기 이벤트로 표시한다.
                 */
                ownNoteChangeExpectedRef.current =
                  true;


                await updateNote(
                  plannerId,
                  {
                    noteContent:
                      JSON.stringify(
                        blocks,
                      ),
                  },
                );


                localNoteDirtyRef.current =
                  false;


                setSaveState(
                  'saved',
                );

              } catch (
                error
              ) {

                console.error(
                  'Note 자동 저장 실패:',
                  error,
                );


                ownNoteChangeExpectedRef.current =
                  false;


                setSaveState(
                  'error',
                );

              } finally {

                noteSavingRef.current =
                  false;


                if (
                  pendingRemoteNoteRef.current
                ) {
                  pendingRemoteNoteRef.current =
                    false;

                  void refreshRemoteNote();
                }
              }
            };


          void save();

        },
        700,
      );


    return () =>
      clearTimeout(
        timer,
      );

  }, [
    blocks,
    plannerId,
    plannerIdReady,
    loading,
    refreshRemoteNote,
  ]);


  // ===========================================================================
  // Memo
  // ===========================================================================

  const detailMap =
    useMemo(
      () =>
        new Map(
          (
            planner?.details ??
            []
          ).map(
            (detail) => [
              detail.detailId,
              detail,
            ],
          ),
        ),
      [
        planner?.details,
      ],
    );


  const hiddenDetails =
    useMemo(
      () =>
        blocks
          .filter(
            (
              block,
            ): block is DetailBlock =>
              block.type ===
                'detail' &&
              block.hidden ===
                true,
          )
          .map(
            (block) => ({
              block,

              detail:
                detailMap.get(
                  block.detailId,
                ),
            }),
          )
          .filter(
            (item) =>
              item.detail !=
              null,
          ),
      [
        blocks,
        detailMap,
      ],
    );


  const rows =
    useMemo(
      () =>
        buildRows(
          blocks,
        ),
      [
        blocks,
      ],
    );


  const inheritedDayMap =
    useMemo(
      () =>
        buildInheritedDayMap(
          blocks,
        ),
      [
        blocks,
      ],
    );


  const tripDays =
    useMemo(
      () => {

        if (
          !planner
        ) {
          return [];
        }

        return buildTripDays(
          planner.startDate,
          planner.endDate,
        );

      },
      [
        planner,
      ],
    );


  const firstTextBlockId =
    useMemo(
      () =>
        blocks.find(
          (
            block,
          ): block is TextBlock =>
            block.type ===
            'text',
        )?.id ??
        null,
      [
        blocks,
      ],
    );


  // ===========================================================================
  // Note 구조 변경 -> TravelDetail 날짜 동기화
  // ===========================================================================

  useEffect(() => {

    if (
      !planner ||
      !hydratedRef.current ||
      !daySyncRequestedRef.current
    ) {
      return;
    }


    const mismatches =
      planner.details.filter(
        (detail) => {

          const inheritedDay =
            inheritedDayMap.get(
              detail.detailId,
            );


          return (
            inheritedDay !=
              null &&
            inheritedDay !==
              detail.dayNumber &&
            !syncingDetailIdsRef.current.has(
              detail.detailId,
            )
          );
        },
      );


    /*
     * 사용자가 Note 구조를 바꿨지만
     * 실제 날짜 변경은 없었던 경우.
     */
    if (
      mismatches.length ===
      0
    ) {
      daySyncRequestedRef.current =
        false;

      return;
    }


    const sync =
      async () => {

        try {

          mismatches.forEach(
            (detail) => {
              syncingDetailIdsRef.current.add(
                detail.detailId,
              );
            },
          );


          const updatedDetails =
            await Promise.all(
              mismatches.map(
                async (
                  detail,
                ) => {

                  const inheritedDay =
                    inheritedDayMap.get(
                      detail.detailId,
                    );


                  if (
                    inheritedDay ==
                    null
                  ) {
                    return detail;
                  }


                  return updateDetail(
                    detail.detailId,
                    makeUpdatePayload(
                      detail,
                      inheritedDay,
                    ),
                  );
                },
              ),
            );


          setPlanner(
            (current) => {

              if (
                !current
              ) {
                return current;
              }


              const updatedMap =
                new Map(
                  updatedDetails.map(
                    (detail) => [
                      detail.detailId,
                      detail,
                    ],
                  ),
                );


              return {
                ...current,

                details:
                  current.details.map(
                    (item) =>
                      updatedMap.get(
                        item.detailId,
                      ) ??
                      item,
                  ),
              };
            },
          );


        } catch (
          error
        ) {

          console.error(
            'Note 날짜 동기화 실패:',
            error,
          );


          setSaveState(
            'error',
          );

        } finally {

          mismatches.forEach(
            (detail) => {
              syncingDetailIdsRef.current.delete(
                detail.detailId,
              );
            },
          );


          /*
           * 한 번의 사용자 구조 변경에 대해서
           * 한 번만 날짜 동기화.
           */
          daySyncRequestedRef.current =
            false;
        }
      };


    void sync();

  }, [
    inheritedDayMap,
    planner,
  ]);


  // ===========================================================================
  // Text Block
  // ===========================================================================

  const updateTextBlock = (
    blockId: string,
    text: string,
  ) => {

    setBlocks(
      (current) =>
        current.map(
          (block) => {

            if (
              block.id !==
                blockId ||
              block.type !==
                'text'
            ) {
              return block;
            }


            return {
              ...block,
              content:
                text,
            };
          },
        ),
    );


    if (
      text.endsWith(
        '/',
      )
    ) {
      setSlashBlockId(
        blockId,
      );

      setSlashMode(
        'root',
      );

      return;
    }


    if (
      slashBlockId ===
      blockId
    ) {
      setSlashBlockId(
        null,
      );

      setSlashMode(
        'root',
      );
    }
  };


  const removeTrailingSlash =
    () => {

      if (
        !slashBlockId
      ) {
        return;
      }


      setBlocks(
        (current) =>
          current.map(
            (block) => {

              if (
                block.id !==
                  slashBlockId ||
                block.type !==
                  'text'
              ) {
                return block;
              }


              return {
                ...block,

                content:
                  block.content.replace(
                    /\/$/,
                    '',
                  ),
              };
            },
          ),
      );
    };


  const openDetailPicker =
    () => {

      if (
        !slashBlockId
      ) {
        return;
      }


      removeTrailingSlash();

      setSlashMode(
        'detail',
      );
    };


  const openDatePicker =
    () => {

      if (
        !slashBlockId
      ) {
        return;
      }


      removeTrailingSlash();

      setSlashMode(
        'date',
      );
    };


  // ===========================================================================
  // 날짜 블록 삽입
  // ===========================================================================

  const insertDateBlock = (
    dayNumber: number,
  ) => {

    if (
      !slashBlockId
    ) {
      return;
    }


    /*
     * Note 구조를 사용자가 직접 변경함.
     * 이번 변경에 대해서만 day sync 허용.
     */
    daySyncRequestedRef.current =
      true;


    setBlocks(
      (current) => {

        const slashIndex =
          current.findIndex(
            (block) =>
              block.id ===
              slashBlockId,
          );


        const newDate =
          createDateBlock(
            dayNumber,
          );


        const newText =
          createTextBlock();


        if (
          slashIndex < 0
        ) {
          return [
            ...current,
            newDate,
            newText,
          ];
        }


        const next = [
          ...current,
        ];


        next.splice(
          slashIndex + 1,
          0,
          newDate,
          newText,
        );


        return next;
      },
    );


    setSlashBlockId(
      null,
    );

    setSlashMode(
      'root',
    );
  };


  // ===========================================================================
  // Detail 카드 삽입
  // ===========================================================================

  const insertDetailCard = (
    detailId: number,
  ) => {

    if (
      !slashBlockId
    ) {
      return;
    }


    daySyncRequestedRef.current =
      true;


    setBlocks(
      (current) => {

        const existingIndex =
          current.findIndex(
            (block) =>
              block.type ===
                'detail' &&
              block.detailId ===
                detailId,
          );


        if (
          existingIndex >=
          0
        ) {
          const existing =
            current[
              existingIndex
            ];


          if (
            existing.type ===
              'detail' &&
            existing.hidden
          ) {
            return current.map(
              (block) =>
                block.id ===
                  existing.id &&
                block.type ===
                  'detail'
                  ? {
                      ...block,
                      hidden:
                        false,
                    }
                  : block,
            );
          }
        }


        const withoutExisting =
          current.filter(
            (block) =>
              !(
                block.type ===
                  'detail' &&
                block.detailId ===
                  detailId
              ),
          );


        const slashIndex =
          withoutExisting.findIndex(
            (block) =>
              block.id ===
              slashBlockId,
          );


        const newCard =
          createDetailBlock(
            detailId,
          );


        const newText =
          createTextBlock();


        if (
          slashIndex < 0
        ) {
          return [
            ...withoutExisting,
            newCard,
            newText,
          ];
        }


        const next = [
          ...withoutExisting,
        ];


        next.splice(
          slashIndex + 1,
          0,
          newCard,
          newText,
        );


        return next;
      },
    );


    setSlashBlockId(
      null,
    );

    setSlashMode(
      'root',
    );
  };


  const insertTextBlock =
    () => {

      if (
        !slashBlockId
      ) {
        return;
      }


      removeTrailingSlash();


      setBlocks(
        (current) => {

          const slashIndex =
            current.findIndex(
              (block) =>
                block.id ===
                slashBlockId,
            );


          const newText =
            createTextBlock();


          if (
            slashIndex < 0
          ) {
            return [
              ...current,
              newText,
            ];
          }


          const next = [
            ...current,
          ];


          next.splice(
            slashIndex + 1,
            0,
            newText,
          );


          return next;
        },
      );


    setSlashBlockId(
      null,
    );

    setSlashMode(
      'root',
    );
  };


  const closeSlashMenu =
    () => {
      setSlashBlockId(
        null,
      );

      setSlashMode(
        'root',
      );
    };


  const hideDetailBlock = (
    blockId: string,
  ) => {

    setBlocks(
      (current) =>
        current.map(
          (block) =>
            block.id ===
              blockId &&
            block.type ===
              'detail'
              ? {
                  ...block,
                  hidden:
                    true,
                }
              : block,
        ),
    );
  };


  const restoreDetailBlock = (
    blockId: string,
  ) => {

    setBlocks(
      (current) =>
        current.map(
          (block) =>
            block.id ===
              blockId &&
            block.type ===
              'detail'
              ? {
                  ...block,
                  hidden:
                    false,
                }
              : block,
        ),
    );
  };


  const removeDetailBlock =
    async (
      blockId: string,
      detailId: number,
      textBlockId?: string,
    ) => {

      try {

        await deleteDetail(
          detailId,
        );


        setPlanner(
          (current) => {

            if (
              !current
            ) {
              return current;
            }


            return {
              ...current,

              details:
                current.details.filter(
                  (detail) =>
                    detail.detailId !==
                    detailId,
                ),
            };
          },
        );


        setBlocks(
          (current) =>
            current.filter(
              (block) =>
                block.id !==
                  blockId &&
                block.id !==
                  textBlockId,
            ),
        );

      } catch (
        error
      ) {

        console.error(
          '장소 블록 삭제 실패',
          error,
        );
      }
    };


  const removeBlock = (
    blockId: string,
  ) => {

    setBlocks(
      (current) => {

        const next =
          current.filter(
            (block) =>
              block.id !==
              blockId,
          );


        return next.length >
          0
          ? next
          : [
              createTextBlock(),
            ];
      },
    );


    if (
      slashBlockId ===
      blockId
    ) {
      setSlashBlockId(
        null,
      );

      setSlashMode(
        'root',
      );
    }
  };


  // ===========================================================================
  // Note drag
  // ===========================================================================

  const handleDragEnd = (
    reorderedRows:
      NoteRow[],
  ) => {

    /*
     * 사용자가 Note 구조를 직접 옮긴 경우에만
     * 날짜 상속을 TravelDetail에 반영한다.
     */
    daySyncRequestedRef.current =
      true;


    setBlocks(
      (current) =>
        rowsToBlocks(
          reorderedRows,
          current,
        ),
    );
  };


  const renderDragHandle = (
    drag: () => void,
    isActive: boolean,
  ) => (

    <Pressable
      onPressIn={
        drag
      }

      hitSlop={
        10
      }

      style={({
        pressed,
      }) => [
        styles.dragHandle,

        (
          pressed ||
          isActive
        ) &&
          styles.dragHandleActive,
      ]}
    >
      <View
        style={
          styles.dragDots
        }
      >
        <View
          style={
            styles.dragDotRow
          }
        >
          <View
            style={
              styles.dragDot
            }
          />

          <View
            style={
              styles.dragDot
            }
          />
        </View>

        <View
          style={
            styles.dragDotRow
          }
        >
          <View
            style={
              styles.dragDot
            }
          />

          <View
            style={
              styles.dragDot
            }
          />
        </View>

        <View
          style={
            styles.dragDotRow
          }
        >
          <View
            style={
              styles.dragDot
            }
          />

          <View
            style={
              styles.dragDot
            }
          />
        </View>
      </View>
    </Pressable>
  );


  const renderDeleteButton = (
    onPress: () => void,
  ) => (

    <Pressable
      onPress={
        onPress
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
  );


  // ===========================================================================
  // Text Input render
  // ===========================================================================

  const renderTextInput = (
    block: TextBlock,
    compact = false,
  ) => {

    const slashOpen =
      slashBlockId ===
      block.id;


    const plannerDetails =
      planner?.details ??
      [];


    return (
      <View
        key={
          block.id
        }

        style={[
          styles.textBlockWrap,

          compact &&
            styles.rowTextBlockWrap,
        ]}
      >
        <TextInput
          value={
            block.content
          }

          onChangeText={(
            text,
          ) =>
            updateTextBlock(
              block.id,
              text,
            )
          }

          placeholder={
            block.id ===
            firstTextBlockId
              ? '자유롭게 여행을 계획하세요'
              : ''
          }

          placeholderTextColor={
            Colors.primaryMuted
          }

          multiline

          scrollEnabled={
            false
          }

          style={[
            styles.noteInput,

            compact &&
              styles.rowNoteInput,
          ]}
        />


        {slashOpen && (
          <View
            style={
              styles.slashMenu
            }
          >

            {slashMode ===
              'root' && (
              <>
                <Pressable
                  style={
                    styles.slashMenuItem
                  }
                  onPress={
                    insertTextBlock
                  }
                >
                  <View
                    style={
                      styles.commandIcon
                    }
                  >
                    <Text
                      style={
                        styles.commandIconText
                      }
                    >
                      T
                    </Text>
                  </View>

                  <View
                    style={
                      styles.commandTextWrap
                    }
                  >
                    <Text
                      style={
                        styles.commandTitle
                      }
                    >
                      텍스트 블록
                    </Text>

                    <Text
                      style={
                        styles.commandDescription
                      }
                    >
                      사진 없이 자유롭게 글을 작성합니다
                    </Text>
                  </View>
                </Pressable>


                <Pressable
                  style={
                    styles.slashMenuItem
                  }
                  onPress={
                    openDatePicker
                  }
                >
                  <View
                    style={
                      styles.commandIcon
                    }
                  >
                    <Text
                      style={
                        styles.commandIconText
                      }
                    >
                      📅
                    </Text>
                  </View>

                  <View
                    style={
                      styles.commandTextWrap
                    }
                  >
                    <Text
                      style={
                        styles.commandTitle
                      }
                    >
                      날짜
                    </Text>

                    <Text
                      style={
                        styles.commandDescription
                      }
                    >
                      아래 블록들이 이 날짜를 상속합니다
                    </Text>
                  </View>
                </Pressable>


                <Pressable
                  style={
                    styles.slashMenuItem
                  }
                  onPress={
                    openDetailPicker
                  }
                >
                  <View
                    style={
                      styles.commandIcon
                    }
                  >
                    <Text
                      style={
                        styles.commandIconText
                      }
                    >
                      📍
                    </Text>
                  </View>

                  <View
                    style={
                      styles.commandTextWrap
                    }
                  >
                    <Text
                      style={
                        styles.commandTitle
                      }
                    >
                      장소 카드
                    </Text>

                    <Text
                      style={
                        styles.commandDescription
                      }
                    >
                      Timeline / Data의 장소를 연결합니다
                    </Text>
                  </View>
                </Pressable>


                <Pressable
                  style={
                    styles.cancelCommand
                  }
                  onPress={
                    closeSlashMenu
                  }
                >
                  <Text
                    style={
                      styles.cancelCommandText
                    }
                  >
                    닫기
                  </Text>
                </Pressable>
              </>
            )}


            {slashMode ===
              'date' && (
              <View
                style={
                  styles.detailPicker
                }
              >
                <Text
                  style={
                    styles.detailPickerTitle
                  }
                >
                  날짜 선택
                </Text>


                {tripDays.map(
                  (day) => (
                    <Pressable
                      key={
                        day.dayNumber
                      }

                      style={
                        styles.dateOption
                      }

                      onPress={() =>
                        insertDateBlock(
                          day.dayNumber,
                        )
                      }
                    >
                      <Text
                        style={
                          styles.dateOptionMain
                        }
                      >
                        {day.label}
                      </Text>

                      <Text
                        style={
                          styles.dateOptionSub
                        }
                      >
                        {day.dayNumber}
                        일차
                      </Text>
                    </Pressable>
                  ),
                )}


                <Pressable
                  style={
                    styles.cancelCommand
                  }
                  onPress={
                    closeSlashMenu
                  }
                >
                  <Text
                    style={
                      styles.cancelCommandText
                    }
                  >
                    취소
                  </Text>
                </Pressable>
              </View>
            )}


            {slashMode ===
              'detail' && (
              <View
                style={
                  styles.detailPicker
                }
              >
                <Text
                  style={
                    styles.detailPickerTitle
                  }
                >
                  삽입할 장소
                </Text>


                {plannerDetails.length ===
                0 ? (

                  <Text
                    style={
                      styles.noDetailText
                    }
                  >
                    아직 등록된 장소가 없어요.
                  </Text>

                ) : (

                  plannerDetails.map(
                    (detail) => (

                      <Pressable
                        key={
                          detail.detailId
                        }

                        style={
                          styles.detailOption
                        }

                        onPress={() =>
                          insertDetailCard(
                            detail.detailId,
                          )
                        }
                      >
                        {detail.imageUrl ? (
                          <Image
                            source={{
                              uri:
                                detail.imageUrl,
                            }}
                            style={
                              styles.detailThumb
                            }
                            resizeMode="cover"
                          />
                        ) : null}


                        <View
                          style={
                            styles.detailOptionText
                          }
                        >
                          <Text
                            style={
                              styles.detailOptionTitle
                            }
                            numberOfLines={
                              1
                            }
                          >
                            {detail.placeName ||
                              '장소명 없음'}
                          </Text>

                          <Text
                            style={
                              styles.detailOptionAddress
                            }
                            numberOfLines={
                              1
                            }
                          >
                            {detail.placeAddress ||
                              '위치 정보 없음'}
                          </Text>
                        </View>
                      </Pressable>
                    ),
                  )
                )}


                <Pressable
                  style={
                    styles.cancelCommand
                  }
                  onPress={
                    closeSlashMenu
                  }
                >
                  <Text
                    style={
                      styles.cancelCommandText
                    }
                  >
                    취소
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };


  // ===========================================================================
  // 찜 장소를 플래너에 추가
  // Note에는 선택 날짜가 없으므로 1일차 마지막 순서에 추가
  // ===========================================================================

  const addWishlistItemToPlanner =
    async (
      wish:
        WishItem,
    ) => {

      if (
        !plannerId ||
        !planner
      ) {
        return;
      }


      const targetDayNumber =
        1;


      const maxOrder =
        planner.details
          .filter(
            (detail) =>
              detail.dayNumber ===
              targetDayNumber,
          )
          .reduce(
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


        const refreshed =
          await getPlanner(
            plannerId,
          );


        setPlanner(
          refreshed,
        );


        setBlocks(
          (current) =>
            syncDetailBlocks(
              current,
              refreshed.details,
            ),
        );

      } catch (
        error
      ) {

        console.error(
          '찜 장소 Note 추가 실패:',
          error,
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
        activeRoute="/planner/schedule/note"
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
        activeRoute="/planner/schedule/note"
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
        activeRoute="/planner/schedule/note"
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
  // Row render
  // ===========================================================================

  const renderDraggableRow =
    ({
      item,
      drag,
      isActive,
    }: RenderItemParams<NoteRow>) => {

      if (
        item.type ===
        'date'
      ) {
        return (
          <View
            style={[
              styles.draggableRowShell,

              isActive &&
                styles.draggableRowActive,
            ]}
          >
            <View
              style={
                styles.handleColumn
              }
            >
              {renderDragHandle(
                drag,
                isActive,
              )}
            </View>


            <View
              style={
                styles.dragContent
              }
            >
              <View
                style={
                  styles.dateBlock
                }
              >
                <Text
                  style={
                    styles.dateTitle
                  }
                >
                  {formatDateBlockLabel(
                    planner.startDate,
                    item.date.dayNumber,
                  )}
                </Text>


                <Text
                  style={
                    styles.dayNumberLabel
                  }
                >
                  {item.date.dayNumber}
                  일차
                </Text>
              </View>
            </View>


            <View
              style={
                styles.deleteColumn
              }
            >
              {renderDeleteButton(
                () =>
                  removeBlock(
                    item.date.id,
                  ),
              )}
            </View>
          </View>
        );
      }


      if (
        item.type ===
        'text'
      ) {
        return (
          <View
            style={[
              styles.draggableRowShell,

              isActive &&
                styles.draggableRowActive,
            ]}
          >
            <View
              style={
                styles.handleColumn
              }
            >
              {renderDragHandle(
                drag,
                isActive,
              )}
            </View>


            <View
              style={
                styles.dragContent
              }
            >
              <View
                style={
                  styles.fullTextRow
                }
              >
                {renderTextInput(
                  item.text,
                )}
              </View>
            </View>


            <View
              style={
                styles.deleteColumn
              }
            >
              {renderDeleteButton(
                () =>
                  removeBlock(
                    item.text.id,
                  ),
              )}
            </View>
          </View>
        );
      }


      const detail =
        detailMap.get(
          item.detail.detailId,
        );


      if (
        !detail
      ) {
        return null;
      }


      return (
        <View
          style={[
            styles.draggableRowShell,

            isActive &&
              styles.draggableRowActive,
          ]}
        >
          <View
            style={
              styles.handleColumn
            }
          >
            {renderDragHandle(
              drag,
              isActive,
            )}
          </View>


          <View
            style={
              styles.dragContent
            }
          >
            <View
              style={
                styles.detailRow
              }
            >
              <View
                style={
                  styles.cardColumn
                }
              >

                {!inheritedDayMap.has(
                  detail.detailId,
                ) && (
                  <View
                    style={
                      styles.timelineDateHint
                    }
                  >
                    <Text
                      style={
                        styles.timelineDateHintText
                      }
                    >
                      {formatDateBlockLabel(
                        planner.startDate,
                        getEffectiveDayNumber(
                          detail,
                          inheritedDayMap,
                        ),
                      )}
                    </Text>

                    <Text
                      style={
                        styles.timelineDateHintSub
                      }
                    >
                      Timeline 기준
                    </Text>
                  </View>
                )}


                <NoteCard
                  imageUrl={
                    detail.imageUrl
                  }

                  title={
                    detail.placeName ||
                    '장소명 없음'
                  }

                  location={
                    detail.placeAddress ||
                    ''
                  }

                  defaultExpanded={
                    false
                  }

                  onHide={() =>
                    hideDetailBlock(
                      item.detail.id,
                    )
                  }
                />
              </View>


              <View
                style={
                  styles.rowTextColumn
                }
              >
                {item.text
                  ? renderTextInput(
                      item.text,
                      true,
                    )
                  : null}
              </View>
            </View>
          </View>


          <View
            style={
              styles.deleteColumn
            }
          >
            {renderDeleteButton(
              () =>
                void removeDetailBlock(
                  item.detail.id,
                  detail.detailId,
                  item.text?.id,
                ),
            )}
          </View>
        </View>
      );
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <AppShell
      activeRoute="/planner/schedule/note"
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

          keyboardShouldPersistTaps="handled"
        >
        <View
          style={
            styles.page
          }
        >

          <DraggableFlatList
            style={
              styles.dragList
            }

            data={
              rows
            }

            keyExtractor={
              getRowKey
            }

            renderItem={
              renderDraggableRow
            }

            onDragEnd={({
              data,
            }) =>
              handleDragEnd(
                data,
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

            removeClippedSubviews={
              false
            }

            initialNumToRender={
              Math.max(
                rows.length,
                1,
              )
            }

            maxToRenderPerBatch={
              Math.max(
                rows.length,
                10,
              )
            }

            contentContainerStyle={
              styles.dragListContent
            }

            ListHeaderComponent={
              <View
                style={
                  styles.pageHeader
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


                    <Text
                      style={
                        styles.noteGuide
                      }
                    >
                      / 로 날짜와 장소 카드를 삽입할 수 있어요
                    </Text>


                    <Text
                      style={
                        styles.saveStatus
                      }
                    >
                      {saveState ===
                      'saving'
                        ? '저장 중...'
                        : saveState ===
                            'saved'
                          ? '자동 저장됨'
                          : saveState ===
                              'error'
                            ? '저장 실패'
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

  onShare={() =>
    console.log(
      '여행 공유하기',
    )
  }
/>
                </View>


                <Text
                  style={
                    styles.dragGuide
                  }
                >
                  왼쪽 점 아이콘을 누른 채 바로 끌어서 블록 순서를 바꿀 수 있어요.
                </Text>


                {hiddenDetails.length >
                  0 && (

                  <View
                    style={
                      styles.hiddenArea
                    }
                  >
                    <Pressable
                      onPress={() =>
                        setShowHiddenDetails(
                          (prev) =>
                            !prev,
                        )
                      }

                      style={({
                        pressed,
                      }) => [
                        styles.hiddenToggle,

                        pressed &&
                          styles.hiddenTogglePressed,
                      ]}
                    >
                      <Text
                        style={
                          styles.hiddenToggleText
                        }
                      >
                        {showHiddenDetails
                          ? '숨긴 장소 닫기'
                          : `숨긴 장소 ${hiddenDetails.length}개 보기`}
                      </Text>
                    </Pressable>


                    {showHiddenDetails && (
                      <View
                        style={
                          styles.hiddenList
                        }
                      >
                        {hiddenDetails.map(
                          ({
                            block,
                            detail,
                          }) => (

                            <View
                              key={
                                block.id
                              }

                              style={
                                styles.hiddenRow
                              }
                            >
                              <Text
                                style={
                                  styles.hiddenTitle
                                }
                                numberOfLines={
                                  1
                                }
                              >
                                {detail?.placeName ||
                                  '장소명 없음'}
                              </Text>


                              <Pressable
                                onPress={() =>
                                  restoreDetailBlock(
                                    block.id,
                                  )
                                }

                                style={({
                                  pressed,
                                }) => [
                                  styles.restoreButton,

                                  pressed &&
                                    styles.restoreButtonPressed,
                                ]}
                              >
                                <Text
                                  style={
                                    styles.restoreButtonText
                                  }
                                >
                                  보이기
                                </Text>
                              </Pressable>
                            </View>
                          ),
                        )}
                      </View>
                    )}
                  </View>
                )}


                <View
                  style={
                    styles.divider
                  }
                />
              </View>
            }

            ListFooterComponent={
              <View
                style={
                  styles.listFooter
                }
              />
            }
          />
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


const styles =
  StyleSheet.create({

    workspace: {
      flex: 1,
      flexDirection: 'row',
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
    },

    dragList: {
      flexGrow: 0,
      overflow: 'visible',
    },

    dragListContent: {
      paddingBottom: 72,
    },

    hiddenArea: {
      gap: 8,
    },

    hiddenToggle: {
      alignSelf: 'flex-start',
      minHeight: 30,
      paddingHorizontal: 10,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F4F7FB',
    },

    hiddenTogglePressed: {
      backgroundColor: '#EAF0F8',
    },

    hiddenToggleText: {
      fontFamily: FontFamily.medium,
      fontSize: 12,
      color: Colors.primaryMuted,
    },

    hiddenList: {
      width: 320,
      maxWidth: '100%',
      gap: 6,
      padding: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#E4E9F0',
      backgroundColor: '#FFFFFF',
    },

    hiddenRow: {
      minHeight: 38,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingHorizontal: 8,
    },

    hiddenTitle: {
      flex: 1,
      fontFamily: FontFamily.regular,
      fontSize: 13,
      color: Colors.primary,
    },

    restoreButton: {
      minHeight: 28,
      paddingHorizontal: 10,
      borderRadius: 7,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#EEF4FC',
    },

    restoreButtonPressed: {
      backgroundColor: '#E1EAF7',
    },

    restoreButtonText: {
      fontFamily: FontFamily.medium,
      fontSize: 11,
      color: Colors.primary,
    },

    pageHeader: {
      width: '100%',
      maxWidth: 1120,
      alignSelf: 'center',
      gap: 20,
      marginBottom: 12,
    },

    listFooter: {
      height: 48,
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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
      gap: 16,
      zIndex: 2000,
      elevation: 2000,
    },

    toolbarLeft: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },

    switcherWrap: {
      position: 'relative',
      zIndex: 2001,
      elevation: 2001,
      flexShrink: 0,
    },

    noteGuide: {
      flexShrink: 1,
      fontFamily:
        FontFamily.regular,
      fontSize: 13,
      color:
        Colors.primaryMuted,
    },

    saveStatus: {
      marginLeft: 'auto',
      fontFamily:
        FontFamily.regular,
      fontSize: 12,
      color:
        Colors.primaryMuted,
    },

    divider: {
      height: 1,
      backgroundColor:
        '#E5E8EC',
    },

    editor: {
      width: '100%',
      maxWidth: 1120,
      alignSelf: 'center',
      gap: 16,
    },

    deleteColumn: {
      width: 38,
      flexShrink: 0,
      alignItems: 'center',
      paddingTop: 12,
    },

    deleteButton: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
    },

    deleteButtonPressed: {
      backgroundColor: '#F3F5F8',
    },

    deleteButtonText: {
      fontFamily:
        FontFamily.regular,
      fontSize: 20,
      lineHeight: 22,
      color:
        Colors.primaryMuted,
    },

    draggableRowShell: {
      width: '100%',
      maxWidth: 1160,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginVertical: 3,
      borderRadius: 12,
    },

    draggableRowActive: {
      backgroundColor: '#F8FAFD',
      shadowColor: '#001F61',
      shadowOffset: {
        width: 0,
        height: 5,
      },
      shadowOpacity: 0.10,
      shadowRadius: 14,
      elevation: 6,
    },

    handleColumn: {
      width: 40,
      flexShrink: 0,
      alignItems: 'center',
      paddingTop: 14,
    },

    dragContent: {
      flex: 1,
      minWidth: 0,
    },

    dragHandle: {
      width: 28,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      cursor: 'grab' as any,
      userSelect: 'none' as any,
    },

    dragHandleActive: {
      backgroundColor: '#EDF3FB',
      cursor: 'grabbing' as any,
    },

    dragDots: {
      gap: 3,
    },

    dragDotRow: {
      flexDirection: 'row',
      gap: 3,
    },

    dragDot: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor:
        Colors.primaryMuted,
    },

    dragGuide: {
      fontFamily:
        FontFamily.regular,
      fontSize: 12,
      color:
        Colors.primaryMuted,
      marginTop: -10,
      paddingLeft: 42,
    },

    fullTextRow: {
      width: '100%',
    },

    dateBlock: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 10,
      marginTop: 16,
      marginBottom: 2,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor:
        '#E8ECF2',
    },

    dateTitle: {
      fontFamily:
        FontFamily.semiBold,
      fontSize: 22,
      lineHeight: 30,
      color:
        Colors.primary,
    },

    dayNumberLabel: {
      fontFamily:
        FontFamily.regular,
      fontSize: 12,
      color:
        Colors.primaryMuted,
    },

    detailRow: {
      width: '100%',
      minHeight: 64,
      flexDirection: 'row',
      alignItems:
        'flex-start',
      gap: 24,
      paddingVertical: 4,
    },

    cardColumn: {
      width: 270,
      flexShrink: 0,
      gap: 6,
    },

    timelineDateHint: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingLeft: 4,
    },

    timelineDateHintText: {
      fontFamily:
        FontFamily.semiBold,
      fontSize: 12,
      color:
        Colors.primary,
    },

    timelineDateHintSub: {
      fontFamily:
        FontFamily.regular,
      fontSize: 10,
      color:
        Colors.primaryMuted,
    },

    rowTextColumn: {
      flex: 1,
      minWidth: 0,
      paddingTop: 3,
    },

    textBlockWrap: {
      position: 'relative',
      width: '100%',
      zIndex: 10,
    },

    rowTextBlockWrap: {
      flex: 1,
    },

    noteInput: {
      width: '100%',
      minHeight: 48,
      fontFamily:
        FontFamily.regular,
      fontSize: 15,
      lineHeight: 25,
      color:
        Colors.primary,
      paddingVertical: 8,
      paddingHorizontal: 2,
      textAlignVertical:
        'top',
      outlineStyle:
        'none' as any,
    },

    rowNoteInput: {
      minHeight: 54,
      paddingTop: 10,
    },

    slashMenu: {
      width: 380,
      maxWidth: '100%',
      marginTop: 4,
      backgroundColor:
        '#FFFFFF',
      borderWidth: 1,
      borderColor:
        '#E5E8EC',
      borderRadius: 12,
      padding: 8,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 8,
      zIndex: 3000,
    },

    slashMenuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 10,
      borderRadius: 9,
    },

    commandIcon: {
      width: 38,
      height: 38,
      borderRadius: 8,
      backgroundColor:
        '#F5F6F8',
      alignItems: 'center',
      justifyContent:
        'center',
    },

    commandIconText: {
      fontSize: 18,
    },

    commandTextWrap: {
      flex: 1,
      gap: 3,
    },

    commandTitle: {
      fontFamily:
        FontFamily.semiBold,
      fontSize: 14,
      color:
        Colors.primary,
    },

    commandDescription: {
      fontFamily:
        FontFamily.regular,
      fontSize: 12,
      color:
        Colors.primaryMuted,
    },

    cancelCommand: {
      alignSelf:
        'flex-end',
      paddingHorizontal: 10,
      paddingVertical: 7,
    },

    cancelCommandText: {
      fontFamily:
        FontFamily.regular,
      fontSize: 12,
      color:
        Colors.primaryMuted,
    },

    detailPicker: {
      gap: 4,
    },

    detailPickerTitle: {
      paddingHorizontal: 10,
      paddingTop: 4,
      paddingBottom: 8,
      fontFamily:
        FontFamily.semiBold,
      fontSize: 13,
      color:
        Colors.primary,
    },

    dateOption: {
      minHeight: 46,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent:
        'space-between',
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 9,
    },

    dateOptionMain: {
      fontFamily:
        FontFamily.medium,
      fontSize: 14,
      color:
        Colors.primary,
    },

    dateOptionSub: {
      fontFamily:
        FontFamily.regular,
      fontSize: 12,
      color:
        Colors.primaryMuted,
    },

    detailOption: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 8,
      borderRadius: 9,
    },

    detailThumb: {
      width: 48,
      height: 42,
      borderRadius: 6,
      backgroundColor:
        '#F1F3F5',
    },

    detailOptionText: {
      flex: 1,
      minWidth: 0,
      gap: 3,
    },

    detailOptionTitle: {
      fontFamily:
        FontFamily.semiBold,
      fontSize: 13,
      color:
        Colors.primary,
    },

    detailOptionAddress: {
      fontFamily:
        FontFamily.regular,
      fontSize: 11,
      color:
        Colors.primaryMuted,
    },

    noDetailText: {
      padding: 12,
      fontFamily:
        FontFamily.regular,
      fontSize: 13,
      color:
        Colors.primaryMuted,
    },

    emptyLabel: {
      fontFamily:
        FontFamily.regular,
      fontSize: 15,
      color:
        Colors.primaryMuted,
      padding: 32,
    },
  });