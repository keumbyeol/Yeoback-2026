import {

  useRouter,

} from 'expo-router';

import {

  NoteCardCollapseIcon,

  NoteCardExpandIcon,

} from '@/features/planner/tool/components/icons';

import {

  useEffect,

  useMemo,

  useRef,

  useState,

} from 'react';

import {

  Image,

  Pressable,

  ScrollView,

  Text,

  useWindowDimensions,

  View,

} from 'react-native';

import {

  AppShell,

} from '@/common/components/layout/AppShell';

import {

  Colors,

  FontFamily,

} from '@/constants/theme';

import {

  getPlanner,

  type PlannerDetail,

  type PlannerWithDetails,

} from '@/api/planner';

import {

  useActivePlannerId,

} from '@/features/planner/hooks/useActivePlanner';

const KAKAO_JS_KEY =

  process.env.EXPO_PUBLIC_KAKAO_JS_KEY;

// =============================================================================

// Helpers

// =============================================================================

/**

 * "2026-07-11" -> "2026.07.11"

 */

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

function parseIsoDate(

  iso:

    string,

) {

  const [

    year,

    month,

    day,

  ] =

    iso

      .split('-')

      .map(

        Number,

      );

  return new Date(

    year,

    (month ?? 1) - 1,

    day ?? 1,

  );

}

/**

 * 날짜를 MM.DD 형태로 표시

 */

function formatShortDate(

  date:

    Date,

) {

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

/**

 * 두 지점 사이 거리(km)

 * Haversine 공식

 */

function distanceKm(

  a: {

    latitude:

      number;

    longitude:

      number;

  },

  b: {

    latitude:

      number;

    longitude:

      number;

  },

) {

  const R =

    6371;

  const dLat =

    (

      (

        b.latitude -

        a.latitude

      ) *

      Math.PI

    ) /

    180;

  const dLng =

    (

      (

        b.longitude -

        a.longitude

      ) *

      Math.PI

    ) /

    180;

  const lat1 =

    (

      a.latitude *

      Math.PI

    ) /

    180;

  const lat2 =

    (

      b.latitude *

      Math.PI

    ) /

    180;

  const h =

    Math.sin(

      dLat /

        2,

    ) **

      2 +

    Math.cos(

      lat1,

    ) *

      Math.cos(

        lat2,

      ) *

      Math.sin(

        dLng /

          2,

      ) **

        2;

  return (

    R *

    2 *

    Math.atan2(

      Math.sqrt(

        h,

      ),

      Math.sqrt(

        1 -

          h,

      ),

    )

  );

}

// =============================================================================

// Day filter

// =============================================================================

type DayFilterOption = {

  dayNumber:

    number;

  label:

    string;

};

/**

 * 여행 시작일 ~ 종료일 기준으로

 * 1일차 / 2일차 / ... 목록 생성

 */

function buildDayOptions(

  startDate:

    string | null,

  endDate:

    string | null,

): DayFilterOption[] {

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

    DayFilterOption[] =

      [];

  const cursor =

    new Date(

      start,

    );

  let dayNumber =

    1;

  while (

    cursor <=

    end

  ) {

    result.push({

      dayNumber,

      label:

        `${dayNumber}일차 · ${formatShortDate(

          cursor,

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

// =============================================================================

// Kakao Maps SDK

// =============================================================================

function useKakaoMapsSdk(

  onReady:

    () => void,

) {

  useEffect(

    () => {

      if (

        typeof document ===

          'undefined' ||

        !KAKAO_JS_KEY

      ) {

        return;

      }

      const w =

        window as any;

      if (

        w.kakao?.maps

      ) {

        onReady();

        return;

      }

      const existing =

        document.getElementById(

          'kakao-maps-sdk',

        ) as

          | HTMLScriptElement

          | null;

      if (

        existing

      ) {

        existing.addEventListener(

          'load',

          () =>

            w.kakao.maps.load(

              onReady,

            ),

        );

        return;

      }

      const script =

        document.createElement(

          'script',

        );

      script.id =

        'kakao-maps-sdk';

      script.src =

        `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`;

      script.async =

        true;

      script.onload =

        () =>

          w.kakao.maps.load(

            onReady,

          );

      document.head.appendChild(

        script,

      );

      // eslint-disable-next-line react-hooks/exhaustive-deps

    },

    [],

  );

}

/**

 * 순서 번호 핀

 */

function createPinElement(

  order:

    number,

  selected:

    boolean,

  onClick:

    () => void,

) {

  const size =

    26;

  const bg =

    selected

      ? '#C0392B'

      : Colors.primary;

  const borderW =

    selected

      ? 3

      : 2;

  const el =

    document.createElement(

      'div',

    );

  el.style.cursor =

    'pointer';

  el.innerHTML =

    `

      <div

        style="

          width:${size}px;

          height:${size}px;

          border-radius:${size / 2}px;

          background:${bg};

          border:${borderW}px solid #fff;

          display:flex;

          align-items:center;

          justify-content:center;

          box-shadow:0 2px 6px rgba(0,0,0,0.25);

        "

      >

        <span

          style="

            font-family:${FontFamily.semiBold};

            font-size:12px;

            color:#fff;

          "

        >

          ${order}

        </span>

      </div>

    `;

  el.onclick =

    onClick;

  return el;

}

// =============================================================================

// Screen

// =============================================================================

export default function MapScreen() {

  const router =

    useRouter();

  const {

    width:

      winW,

    height:

      winH,

  } =

    useWindowDimensions();

  const [

    plannerId,

  ] =

    useActivePlannerId();

  const [

    planner,

    setPlanner,

  ] =

    useState<

      PlannerWithDetails | null

    >(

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

    selectedDetailId,

    setSelectedDetailId,

  ] =

    useState<

      number | null

    >(

      null,

    );

  /**

   * null = 전체 경로

   * number = 특정 일차

   */

  const [

    selectedDay,

    setSelectedDay,

  ] =

    useState<

      number | null

    >(

      null,

    );

  const [

    routeOpen,

    setRouteOpen,

  ] =

    useState(

      false,

    );

  const [

    sdkReady,

    setSdkReady,

  ] =

    useState(

      false,

    );

  const mapContainerRef =

    useRef<View>(

      null,

    );

  const kakaoMapRef =

    useRef<any>(

      null,

    );

  const overlaysRef =

    useRef<any[]>(

      [],

    );

  const polylineRef =

    useRef<any>(

      null,

    );

  useKakaoMapsSdk(

    () =>

      setSdkReady(

        true,

      ),

  );

  // ===========================================================================

  // Planner 조회

  // ===========================================================================

  useEffect(

    () => {

      let cancelled =

        false;

      (

        async () => {

          if (

            !plannerId

          ) {

            setLoading(

              false,

            );

            return;

          }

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

              '지도 planner 조회 실패:',

              error,

            );

            if (

              !cancelled

            ) {

              setPlanner(

                null,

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

    },

    [

      plannerId,

    ],

  );

  // ===========================================================================

  // 전체 일정

  // ===========================================================================

  const allStops =

    useMemo(

      () => {

        const details =

          planner?.details ??

          [];

        return [

          ...details,

        ].sort(

          (

            a,

            b,

          ) =>

            a.dayNumber -

              b.dayNumber ||

            a.travelOrder -

              b.travelOrder,

        );

      },

      [

        planner,

      ],

    );

  // ===========================================================================

  // 날짜 목록

  // ===========================================================================

  const dayOptions =

    useMemo(

      () =>

        buildDayOptions(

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

  // ===========================================================================

  // 선택 날짜 기준 일정

  // ===========================================================================

  const visibleStops =

    useMemo(

      () => {

        if (

          selectedDay ===

          null

        ) {

          return allStops;

        }

        return allStops.filter(

          (

            stop,

          ) =>

            stop.dayNumber ===

            selectedDay,

        );

      },

      [

        allStops,

        selectedDay,

      ],

    );

  // ===========================================================================

  // 현재 필터 라벨

  // ===========================================================================

  const selectedRouteLabel =

    useMemo(

      () => {

        if (

          selectedDay ===

          null

        ) {

          return '전체 경로';

        }

        return (

          dayOptions.find(

            (

              option,

            ) =>

              option.dayNumber ===

              selectedDay,

          )?.label ??

          `${selectedDay}일차`

        );

      },

      [

        selectedDay,

        dayOptions,

      ],

    );

  // ===========================================================================

  // 날짜 필터 선택

  // ===========================================================================

  const selectDayFilter =

    (

      dayNumber:

        number | null,

    ) => {

      setSelectedDay(

        dayNumber,

      );

      setSelectedDetailId(

        null,

      );

      setRouteOpen(

        false,

      );

    };

  // ===========================================================================

  // 지도 렌더링

  // ===========================================================================

  useEffect(

    () => {

      if (

        !sdkReady

      ) {

        return;

      }

      const w =

        window as any;

      const container =

        mapContainerRef.current as

          unknown as

          HTMLElement | null;

      if (

        !container

      ) {

        return;

      }

      try {

        // ---------------------------------------------------------------------

        // 최초 지도 생성

        // ---------------------------------------------------------------------

        if (

          !kakaoMapRef.current

        ) {

          kakaoMapRef.current =

            new w.kakao.maps.Map(

              container,

              {

                center:

                  new w.kakao.maps.LatLng(

                    37.5665,

                    126.978,

                  ),

                level:

                  8,

              },

            );

        }

        const map =

          kakaoMapRef.current;

        map.relayout();

        // ---------------------------------------------------------------------

        // 기존 핀 제거

        // ---------------------------------------------------------------------

        overlaysRef.current.forEach(

          (

            overlay,

          ) =>

            overlay.setMap(

              null,

            ),

        );

        overlaysRef.current =

          [];

        // ---------------------------------------------------------------------

        // 기존 경로 제거

        // ---------------------------------------------------------------------

        if (

          polylineRef.current

        ) {

          polylineRef.current.setMap(

            null,

          );

          polylineRef.current =

            null;

        }

        // ---------------------------------------------------------------------

        // 현재 필터에 맞는 좌표만 사용

        // ---------------------------------------------------------------------

        const withCoords =

          visibleStops.filter(

            (

              stop,

            ) =>

              stop.latitude !=

                null &&

              stop.longitude !=

                null,

          );

        if (

          withCoords.length ===

          0

        ) {

          return;

        }

        const bounds =

          new w.kakao.maps.LatLngBounds();

        const path:

          any[] =

            [];

        withCoords.forEach(

          (

            stop,

            index,

          ) => {

            const position =

              new w.kakao.maps.LatLng(

                stop.latitude!,

                stop.longitude!,

              );

            bounds.extend(

              position,

            );

            path.push(

              position,

            );

            const element =

              createPinElement(

                index +

                  1,

                selectedDetailId ===

                  stop.detailId,

                () => {

                  setSelectedDetailId(

                    (

                      previous,

                    ) =>

                      previous ===

                      stop.detailId

                        ? null

                        : stop.detailId,

                  );

                },

              );

            const overlay =

              new w.kakao.maps.CustomOverlay({

                position,

                content:

                  element,

                yAnchor:

                  0.5,

                xAnchor:

                  0.5,

              });

            overlay.setMap(

              map,

            );

            overlaysRef.current.push(

              overlay,

            );

          },

        );

        // ---------------------------------------------------------------------

        // 경로선

        // ---------------------------------------------------------------------

        if (

          path.length >

          1

        ) {

          polylineRef.current =

            new w.kakao.maps.Polyline({

              path,

              strokeWeight:

                3,

              strokeColor:

                Colors.primary,

              strokeOpacity:

                0.8,

              strokeStyle:

                'solid',

            });

          polylineRef.current.setMap(

            map,

          );

        }

        // ---------------------------------------------------------------------

        // 현재 날짜 핀들이 모두 보이도록

        // ---------------------------------------------------------------------

        map.setBounds(

          bounds,

        );

      } catch (

        error

      ) {

        console.error(

          '카카오맵을 그리는 중 오류가 발생했어요:',

          error,

        );

      }

    },

    [

      sdkReady,

      visibleStops,

      selectedDetailId,

      winW,

      winH,

    ],

  );

  // ===========================================================================

  // 장소 Focus

  // ===========================================================================

  const focusStop =

    (

      stop:

        PlannerDetail,

    ) => {

      const isSelected =

        selectedDetailId ===

        stop.detailId;

      setSelectedDetailId(

        isSelected

          ? null

          : stop.detailId,

      );

      const w =

        window as any;

      if (

        !isSelected &&

        kakaoMapRef.current &&

        stop.latitude !=

          null &&

        stop.longitude !=

          null

      ) {

        kakaoMapRef.current.panTo(

          new w.kakao.maps.LatLng(

            stop.latitude,

            stop.longitude,

          ),

        );

      }

    };

  // ===========================================================================

  // Zoom

  // ===========================================================================

  const zoomBy =

    (

      delta:

        number,

    ) => {

      const map =

        kakaoMapRef.current;

      if (

        !map

      ) {

        return;

      }

      const next =

        Math.min(

          14,

          Math.max(

            1,

            map.getLevel() +

              delta,

          ),

        );

      map.setLevel(

        next,

      );

    };

  // ===========================================================================

  // 현재 필터 거리 계산

  // ===========================================================================

  const totalDistanceKm =

    useMemo(

      () => {

        const withCoords =

          visibleStops.filter(

            (

              stop,

            ) =>

              stop.latitude !=

                null &&

              stop.longitude !=

                null,

          );

        let total =

          0;

        for (

          let i =

            1;

          i <

          withCoords.length;

          i++

        ) {

          total +=

            distanceKm(

              {

                latitude:

                  withCoords[

                    i - 1

                  ].latitude!,

                longitude:

                  withCoords[

                    i - 1

                  ].longitude!,

              },

              {

                latitude:

                  withCoords[

                    i

                  ].latitude!,

                longitude:

                  withCoords[

                    i

                  ].longitude!,

              },

            );

        }

        return total;

      },

      [

        visibleStops,

      ],

    );

  // ===========================================================================

  // 방어 화면

  // ===========================================================================

  if (

    !plannerId

  ) {

    return (

      <AppShell

        activeRoute="/planner/map/map"
        mode="planner"

        flexContent

      >

        <View

          style={

            styles.emptyPage

          }

        >

          <Text

            style={

              styles.pageSubtitle

            }

          >

            아직 선택된 여행이 없어요

          </Text>

          <Pressable

            style={

              styles.emptyLinkButton

            }

            onPress={() =>

              router.push(

                '/global/trips',

              )

            }

          >

            <Text

              style={

                styles.emptyLinkText

              }

            >

              여행 기록으로 가기

            </Text>

          </Pressable>

        </View>

      </AppShell>

    );

  }

  if (

    loading

  ) {

    return (

      <AppShell

        activeRoute="/planner/map/map"
        mode="planner"

        flexContent

      >

        <View

          style={

            styles.emptyPage

          }

        >

          <Text

            style={

              styles.pageSubtitle

            }

          >

            불러오는 중...

          </Text>

        </View>

      </AppShell>

    );

  }

  if (

    !planner

  ) {

    return (

      <AppShell

        activeRoute="/planner/map/map"
        mode="planner"

        flexContent

      >

        <View

          style={

            styles.emptyPage

          }

        >

          <Text

            style={

              styles.pageSubtitle

            }

          >

            여행 정보를 찾을 수 없어요.

          </Text>

        </View>

      </AppShell>

    );

  }

  // ===========================================================================

  // Render

  // ===========================================================================

  return (

    <AppShell

      activeRoute="/planner/map/map"
        mode="planner"

      flexContent

    >

      <View

        style={

          styles.page

        }

      >

        {/* ============================================================= */}

        {/* Header */}

        {/* ============================================================= */}

        <View

          style={

            styles.headerRow

          }

        >

          <View>

            <Text

              style={

                styles.pageTitle

              }

            >

              지도

            </Text>

            <Text

              style={

                styles.pageSubtitle

              }

            >

              여행의 발자취를 따라 장소를 확인해 보세요

            </Text>

          </View>

          <View>

            <Text

              style={

                styles.tripName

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

              ).slice(

                5,

              )}

            </Text>

          </View>

        </View>

        {/* ============================================================= */}

        {/* Body */}

        {/* ============================================================= */}

        <View

          style={

            styles.body

          }

        >

          {/* =========================================================== */}

          {/* Left panel */}

          {/* =========================================================== */}

          <View

            style={

              styles.panel

            }

          >

            {/* ========================================================= */}

            {/* 날짜 필터 */}

            {/* ========================================================= */}

            <View

              style={

                styles.routePillRow

              }

            >

              <Pressable

                onPress={() =>

                  setRouteOpen(

                    (

                      value,

                    ) =>

                      !value,

                  )

                }

                style={[

                  styles.routePill,

                  routeOpen &&

                    styles.routePillOpen,

                ]}

              >

                <Text

                  style={

                    styles.routePillLabel

                  }

                  numberOfLines={

                    1

                  }

                >

                  {selectedRouteLabel}

                </Text>

               {routeOpen ? (

  <NoteCardCollapseIcon

    size={22}

  />

) : (

  <NoteCardExpandIcon

    size={22}

  />

)}

              </Pressable>

              {routeOpen && (

                <View

                  style={

                    styles.routeDropdown

                  }

                >

                  <ScrollView

                    style={

                      styles.routeDropdownScroll

                    }

                    showsVerticalScrollIndicator={

                      false

                    }

                  >

                    {/* 전체 */}

                    <Pressable

                      style={[

                        styles.routeOption,

                        selectedDay ===

                          null &&

                          styles.routeOptionActive,

                      ]}

                      onPress={() =>

                        selectDayFilter(

                          null,

                        )

                      }

                    >

                      <Text

                        style={[

                          styles.routeOptionText,

                          selectedDay ===

                            null &&

                            styles.routeOptionTextActive,

                        ]}

                      >

                        전체 경로

                      </Text>

                    </Pressable>

                    {/* 날짜 */}

                    {dayOptions.map(

                      (

                        option,

                      ) => {

                        const active =

                          selectedDay ===

                          option.dayNumber;

                        return (

                          <Pressable

                            key={

                              option.dayNumber

                            }

                            style={[

                              styles.routeOption,

                              active &&

                                styles.routeOptionActive,

                            ]}

                            onPress={() =>

                              selectDayFilter(

                                option.dayNumber,

                              )

                            }

                          >

                            <Text

                              style={[

                                styles.routeOptionText,

                                active &&

                                  styles.routeOptionTextActive,

                              ]}

                            >

                              {option.label}

                            </Text>

                          </Pressable>

                        );

                      },

                    )}

                  </ScrollView>

                </View>

              )}

            </View>

            {/* ========================================================= */}

            {/* 장소 목록 */}

            {/* ========================================================= */}

            <ScrollView

              style={

                styles.stopsList

              }

              contentContainerStyle={

                styles.stopsListContent

              }

            >

              {visibleStops.length ===

              0 ? (

                <Text

                  style={

                    styles.emptyStopsText

                  }

                >

                  이 날짜에는 등록된 일정이 없어요

                </Text>

              ) : (

                visibleStops.map(

                  (

                    stop,

                    index,

                  ) => {

                    const isSelected =

                      selectedDetailId ===

                      stop.detailId;

                    return (

                      <Pressable

                        key={

                          stop.detailId

                        }

                        onPress={() =>

                          focusStop(

                            stop,

                          )

                        }

                        style={[

                          styles.stopRow,

                          isSelected &&

                            styles.stopRowSelected,

                        ]}

                      >

                        <View

                          style={[

                            styles.stopBadge,

                            isSelected && {

                              backgroundColor:

                                '#C0392B',

                            },

                          ]}

                        >

                          <Text

                            style={

                              styles.stopBadgeLabel

                            }

                          >

                            {index +

                              1}

                          </Text>

                        </View>

                        {stop.imageUrl ? (

                          <Image

                            source={{

                              uri:

                                stop.imageUrl,

                            }}

                            style={

                              styles.stopImage

                            }

                            resizeMode="cover"

                          />

                        ) : (

                          <View

                            style={[

                              styles.stopImage,

                              {

                                backgroundColor:

                                  Colors.placeholder,

                              },

                            ]}

                          />

                        )}

                        <View

                          style={

                            styles.stopTextCol

                          }

                        >

                          <Text

                            style={

                              styles.stopTitle

                            }

                            numberOfLines={

                              1

                            }

                          >

                            {stop.placeName}

                          </Text>

                          <Text

                            style={

                              styles.stopAddress

                            }

                            numberOfLines={

                              1

                            }

                          >

                            {stop.placeAddress}

                          </Text>

                        </View>

                      </Pressable>

                    );

                  },

                )

              )}

            </ScrollView>

            {/* ========================================================= */}

            {/* Footer */}

            {/* ========================================================= */}

            <View

              style={

                styles.panelFooter

              }

            >

              <Text

                style={

                  styles.panelFooterLabel

                }

              >

                {visibleStops.length}

                개 명소

              </Text>

              <View

                style={

                  styles.panelFooterDivider

                }

              />

              <Text

                style={

                  styles.panelFooterLabel

                }

              >

                총 이동 거리{' '}

                <Text

                  style={{

                    fontFamily:

                      FontFamily.semiBold,

                  }}

                >

                  {totalDistanceKm.toFixed(

                    1,

                  )}{' '}

                  km

                </Text>

              </Text>

            </View>

          </View>

          {/* =========================================================== */}

          {/* Map */}

          {/* =========================================================== */}

          <View

            style={

              styles.mapArea

            }

          >

            {!KAKAO_JS_KEY ? (

              <View

                style={

                  styles.overlayCenter

                }

              >

                <Text

                  style={

                    styles.pageSubtitle

                  }

                >

                  지도 키가 설정되지 않았어요.

                </Text>

              </View>

            ) : (

              <>

                <View

                  ref={

                    mapContainerRef

                  }

                  style={{

                    width:

                      '100%',

                    height:

                      '100%',

                  }}

                />

                {/* Zoom */}

                <View

                  style={

                    styles.zoomControls

                  }

                >

                  <Pressable

                    onPress={() =>

                      zoomBy(

                        -1,

                      )

                    }

                    style={

                      styles.zoomButton

                    }

                  >

                    <Text

                      style={

                        styles.zoomButtonLabel

                      }

                    >

                      +

                    </Text>

                  </Pressable>

                  <Pressable

                    onPress={() =>

                      zoomBy(

                        1,

                      )

                    }

                    style={[

                      styles.zoomButton,

                      {

                        borderTopWidth:

                          1,

                        borderTopColor:

                          Colors.border,

                      },

                    ]}

                  >

                    <Text

                      style={

                        styles.zoomButtonLabel

                      }

                    >

                      −

                    </Text>

                  </Pressable>

                </View>

                {/* 선택한 날짜에 좌표가 없는 경우 */}

                {visibleStops.length >

                  0 &&

                  visibleStops.every(

                    (

                      stop,

                    ) =>

                      stop.latitude ==

                        null ||

                      stop.longitude ==

                        null,

                  ) && (

                    <View

                      style={

                        styles.overlayCenter

                      }

                      pointerEvents="none"

                    >

                      <Text

                        style={

                          styles.pageSubtitle

                        }

                      >

                        위치 정보가 있는 일정이 없어요

                      </Text>

                    </View>

                  )}

                {/* 선택한 날짜 자체에 일정 없음 */}

                {visibleStops.length ===

                  0 && (

                  <View

                    style={

                      styles.overlayCenter

                    }

                    pointerEvents="none"

                  >

                    <Text

                      style={

                        styles.pageSubtitle

                      }

                    >

                      이 날짜에는 등록된 일정이 없어요

                    </Text>

                  </View>

                )}

              </>

            )}

          </View>

        </View>

      </View>

    </AppShell>

  );

}

// =============================================================================

// Styles

// =============================================================================

const styles = {

  page: {

    flex:

      1,

    padding:

      32,

    gap:

      20,

  },

  emptyPage: {

    flex:

      1,

    padding:

      32,

    gap:

      16,

    alignItems:

      'flex-start' as const,

  },

  headerRow: {

    flexDirection:

      'row' as const,

    justifyContent:

      'space-between' as const,

    alignItems:

      'flex-start' as const,

    gap:

      20,

  },

  pageTitle: {

    fontFamily:

      FontFamily.logo,

    fontSize:

      34,

    color:

      Colors.primary,

  },

  pageSubtitle: {

    fontFamily:

      FontFamily.regular,

    fontSize:

      17,

    color:

      Colors.textBody,

    marginTop:

      8,

  },

  emptyLinkButton: {

    width:

      180,

    height:

      36,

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

  emptyLinkText: {

    fontFamily:

      FontFamily.light,

    fontSize:

      13,

    color:

      Colors.primary,

  },

  tripName: {

    fontFamily:

      FontFamily.semiBold,

    fontSize:

      22,

    color:

      Colors.primary,

    textAlign:

      'right' as const,

  },

  tripDate: {

    fontFamily:

      FontFamily.regular,

    fontSize:

      15,

    color:

      Colors.textBody,

    textAlign:

      'right' as const,

    marginTop:

      4,

  },

  // =========================================================================

  // Layout

  // =========================================================================

  body: {

    flex:

      1,

    flexDirection:

      'row' as const,

    gap:

      23,

  },

  panel: {

    width:

      270,

    borderWidth:

      1,

    borderColor:

      Colors.border,

    borderRadius:

      10,

    backgroundColor:

      Colors.white,

    paddingTop:

      18,

    paddingBottom:

      20,

    gap:

      12,

    /*

     * dropdown이 목록 뒤로 들어가지 않도록

     */

    zIndex:

      20,

    elevation:

      20,

  },

  // =========================================================================

  // Route filter

  // =========================================================================

  routePillRow: {

    position:

      'relative' as const,

    paddingHorizontal:

      20,

    zIndex:

      100,

    elevation:

      100,

  },

  routePill: {

    alignSelf:

      'flex-start' as const,

    minWidth:

      150,

    maxWidth:

      210,

    height:

      32,

    paddingHorizontal:

      12,

    borderRadius:

      16,

    borderWidth:

      1,

    borderColor:

      Colors.border,

    backgroundColor:

      Colors.white,

    flexDirection:

      'row' as const,

    alignItems:

      'center' as const,

    justifyContent:

      'space-between' as const,

    gap:

      10,

  },

  routePillOpen: {

    borderColor:

      Colors.primaryMuted,

    backgroundColor:

      '#F8FAFD',

  },

  routePillLabel: {

    flexShrink:

      1,

    fontFamily:

      FontFamily.medium,

    fontSize:

      13,

    color:

      Colors.primary,

  },

  routeDropdown: {

    position:

      'absolute' as const,

    left:

      20,

    top:

      38,

    width:

      190,

    maxHeight:

      220,

    backgroundColor:

      Colors.white,

    borderRadius:

      10,

    borderWidth:

      1,

    borderColor:

      Colors.border,

    boxShadow:

      '0px 6px 18px rgba(0, 31, 97, 0.15)',

    overflow:

      'hidden' as const,

    zIndex:

      101,

    elevation:

      101,

  },

  routeDropdownScroll: {

    maxHeight:

      220,

  },

  routeOption: {

    minHeight:

      38,

    paddingHorizontal:

      14,

    alignItems:

      'flex-start' as const,

    justifyContent:

      'center' as const,

    borderBottomWidth:

      1,

    borderBottomColor:

      '#EEF2F7',

  },

  routeOptionActive: {

    backgroundColor:

      '#EAF2FF',

  },

  routeOptionText: {

    fontFamily:

      FontFamily.regular,

    fontSize:

      13,

    color:

      Colors.textBody,

  },

  routeOptionTextActive: {

    fontFamily:

      FontFamily.semiBold,

    color:

      Colors.primary,

  },

  // =========================================================================

  // Stops

  // =========================================================================

  stopsList: {

    flex:

      1,

    zIndex:

      1,

  },

  stopsListContent: {

    paddingHorizontal:

      20,

    gap:

      12,

  },

  emptyStopsText: {

    paddingVertical:

      24,

    fontFamily:

      FontFamily.regular,

    fontSize:

      13,

    color:

      Colors.primaryMuted,

    textAlign:

      'center' as const,

  },

  stopRow: {

    flexDirection:

      'row' as const,

    alignItems:

      'center' as const,

    gap:

      12,

    padding:

      5,

  },

  stopRowSelected: {

    backgroundColor:

      '#EAF2FF',

    borderRadius:

      8,

  },

  stopBadge: {

    width:

      24,

    height:

      24,

    borderRadius:

      12,

    backgroundColor:

      Colors.primary,

    alignItems:

      'center' as const,

    justifyContent:

      'center' as const,

    flexShrink:

      0,

  },

  stopBadgeLabel: {

    fontFamily:

      FontFamily.semiBold,

    fontSize:

      12,

    color:

      Colors.white,

  },

  stopImage: {

    width:

      68,

    height:

      58,

    borderRadius:

      4,

    flexShrink:

      0,

  },

  stopTextCol: {

    flex:

      1,

    minWidth:

      0,

    gap:

      6,

  },

  stopTitle: {

    fontFamily:

      FontFamily.medium,

    fontSize:

      15,

    color:

      Colors.primary,

  },

  stopAddress: {

    fontFamily:

      FontFamily.regular,

    fontSize:

      12,

    color:

      Colors.textBody,

  },

  // =========================================================================

  // Footer

  // =========================================================================

  panelFooter: {

    marginHorizontal:

      20,

    height:

      30,

    flexDirection:

      'row' as const,

    alignItems:

      'center' as const,

    borderWidth:

      1,

    borderColor:

      Colors.border,

    borderRadius:

      6,

  },

  panelFooterLabel: {

    flex:

      1,

    textAlign:

      'center' as const,

    fontFamily:

      FontFamily.regular,

    fontSize:

      13,

    color:

      Colors.primary,

  },

  panelFooterDivider: {

    width:

      1,

    height:

      '100%' as const,

    backgroundColor:

      Colors.border,

  },

  // =========================================================================

  // Map

  // =========================================================================

  mapArea: {

    flex:

      1,

    borderRadius:

      8,

    backgroundColor:

      '#E7ECEF',

    overflow:

      'hidden' as const,

  },

  overlayCenter: {

    position:

      'absolute' as const,

    left:

      0,

    right:

      0,

    top:

      0,

    bottom:

      0,

    alignItems:

      'center' as const,

    justifyContent:

      'center' as const,

  },

  zoomControls: {

    position:

      'absolute' as const,

    left:

      12,

    top:

      12,

    width:

      26,

    borderRadius:

      4,

    backgroundColor:

      Colors.white,

    borderWidth:

      1,

    borderColor:

      Colors.border,

    overflow:

      'hidden' as const,

  },

  zoomButton: {

    height:

      26,

    alignItems:

      'center' as const,

    justifyContent:

      'center' as const,

  },

  zoomButtonLabel: {

    fontFamily:

      FontFamily.medium,

    fontSize:

      16,

    color:

      Colors.primary,

  },

};