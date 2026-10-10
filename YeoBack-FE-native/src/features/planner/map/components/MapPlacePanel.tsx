import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  NoteCardCollapseIcon,
  NoteCardExpandIcon,
} from '@/features/planner/tool/components/icons';

import type {
  PlannerWithDetails,
} from '@/api/planner';


const KAKAO_JS_KEY =
  process.env.EXPO_PUBLIC_KAKAO_JS_KEY;


// =============================================================================
// Props
// =============================================================================

type Props = {
  planner:
    PlannerWithDetails;

  onClose:
    () => void;
};


// =============================================================================
// Date helpers
// =============================================================================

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


type DayOption = {
  dayNumber:
    number;

  label:
    string;
};


function buildDayOptions(
  startDate:
    string | null,

  endDate:
    string | null,
): DayOption[] {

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
    DayOption[] =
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
// Distance
// =============================================================================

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
// Kakao Maps SDK
// =============================================================================

function useKakaoMapsSdk(
  onReady:
    () => void,
) {

  useEffect(
    () => {

      if (
        Platform.OS !==
          'web' ||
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

        w.kakao.maps.load(
          onReady,
        );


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

        const handleLoad =
          () => {

            if (
              w.kakao?.maps
            ) {

              w.kakao.maps.load(
                onReady,
              );
            }
          };


        existing.addEventListener(
          'load',
          handleLoad,
        );


        return () => {

          existing.removeEventListener(
            'load',
            handleLoad,
          );
        };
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
        () => {

          if (
            w.kakao?.maps
          ) {

            w.kakao.maps.load(
              onReady,
            );
          }
        };


      document.head.appendChild(
        script,
      );

    },
    [
      onReady,
    ],
  );
}


// =============================================================================
// Pin
// =============================================================================

function createPinElement(
  order:
    number,

  selected:
    boolean,

  onClick:
    () => void,
) {

  const size =
    selected
      ? 30
      : 27;


  const background =
    selected
      ? '#C0392B'
      : Colors.primary;


  const element =
    document.createElement(
      'div',
    );


  element.style.cursor =
    'pointer';


  element.innerHTML =
    `
      <div
        style="
          width:${size}px;
          height:${size}px;
          border-radius:${size / 2}px;
          background:${background};
          border:2px solid #ffffff;
          display:flex;
          align-items:center;
          justify-content:center;
          box-shadow:0 2px 7px rgba(0,0,0,0.28);
          transition:0.15s;
        "
      >
        <span
          style="
            font-family:${FontFamily.semiBold};
            font-size:12px;
            color:#ffffff;
          "
        >
          ${order}
        </span>
      </div>
    `;


  element.onclick =
    onClick;


  return element;
}


// =============================================================================
// Component
// =============================================================================

export function MapPlacePanel({
  planner,
  onClose,
}: Props) {

  // ===========================================================================
  // State
  // ===========================================================================

  /**
   * null = 전체 경로
   * number = 선택된 일차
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
    filterOpen,
    setFilterOpen,
  ] =
    useState(
      false,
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


  const [
    sdkReady,
    setSdkReady,
  ] =
    useState(
      false,
    );


  // ===========================================================================
  // Kakao refs
  // ===========================================================================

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
    () => {

      setSdkReady(
        true,
      );
    },
  );


  // ===========================================================================
  // 전체 일정
  // ===========================================================================

  const allStops =
    useMemo(
      () => {

        return [
          ...(
            planner.details ??
            []
          ),
        ].sort(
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
        );

      },
      [
        planner.details,
      ],
    );


  // ===========================================================================
  // 날짜 옵션
  // ===========================================================================

  const dayOptions =
    useMemo(
      () =>
        buildDayOptions(
          planner.startDate,
          planner.endDate,
        ),
      [
        planner.startDate,
        planner.endDate,
      ],
    );


  // ===========================================================================
  // 보이는 일정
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
  // 필터 라벨
  // ===========================================================================

  const filterLabel =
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
              item,
            ) =>
              item.dayNumber ===
              selectedDay,
          )?.label ??
          `${selectedDay}일차`
        );

      },
      [
        dayOptions,
        selectedDay,
      ],
    );


  // ===========================================================================
  // 날짜 선택
  // ===========================================================================

  const selectDay =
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


      setFilterOpen(
        false,
      );
    };


  // ===========================================================================
  // 지도 표시
  // ===========================================================================

  useEffect(
    () => {

      if (
        !sdkReady ||
        Platform.OS !==
          'web'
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
        // 지도 생성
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
          ) => {

            overlay.setMap(
              null,
            );
          },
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
        // 좌표 있는 장소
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
                      current,
                    ) =>
                      current ===
                      stop.detailId
                        ? null
                        : stop.detailId,
                  );


                  map.panTo(
                    position,
                  );
                },
              );


            const overlay =
              new w.kakao.maps.CustomOverlay({
                position,

                content:
                  element,

                xAnchor:
                  0.5,

                yAnchor:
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
                0.78,

              strokeStyle:
                'solid',
            });


          polylineRef.current.setMap(
            map,
          );
        }


        // ---------------------------------------------------------------------
        // 자동 범위
        // ---------------------------------------------------------------------

        map.setBounds(
          bounds,
        );

      } catch (
        error
      ) {

        console.error(
          '지도 패널 렌더링 실패:',
          error,
        );
      }

    },
    [
      sdkReady,
      visibleStops,
      selectedDetailId,
    ],
  );


  // ===========================================================================
  // 확대 / 축소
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


      const nextLevel =
        Math.min(
          14,

          Math.max(
            1,

            map.getLevel() +
              delta,
          ),
        );


      map.setLevel(
        nextLevel,
      );
    };


  // ===========================================================================
  // 총 거리
  // ===========================================================================

  const totalDistance =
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
          let index =
            1;

          index <
          withCoords.length;

          index++
        ) {

          total +=
            distanceKm(
              {
                latitude:
                  withCoords[
                    index - 1
                  ].latitude!,

                longitude:
                  withCoords[
                    index - 1
                  ].longitude!,
              },

              {
                latitude:
                  withCoords[
                    index
                  ].latitude!,

                longitude:
                  withCoords[
                    index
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


  const hasCoordinates =
    visibleStops.some(
      (
        stop,
      ) =>
        stop.latitude !=
          null &&
        stop.longitude !=
          null,
    );


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <View
      style={
        styles.panel
      }
    >

      {/* ============================================================= */}
      {/* Header */}
      {/* ============================================================= */}

      <View
        style={
          styles.header
        }
      >

        <Text
          style={
            styles.title
          }
        >
          지도 & 장소
        </Text>


        <Pressable
          onPress={
            onClose
          }

          hitSlop={
            8
          }

          style={({
            pressed,
          }) => [
            styles.closeButton,

            pressed &&
              styles.closeButtonPressed,
          ]}
        >

          <Text
            style={
              styles.closeButtonText
            }
          >
            ×
          </Text>

        </Pressable>

      </View>


      {/* ============================================================= */}
      {/* 날짜 필터 */}
      {/* ============================================================= */}

      <View
        style={
          styles.filterArea
        }
      >

        <Pressable
          onPress={() =>
            setFilterOpen(
              (
                current,
              ) =>
                !current,
            )
          }

          style={[
            styles.filterButton,

            filterOpen &&
              styles.filterButtonOpen,
          ]}
        >

          <Text
            style={
              styles.filterButtonText
            }

            numberOfLines={
              1
            }
          >
            {filterLabel}
          </Text>


          {filterOpen ? (

            <NoteCardCollapseIcon
              size={
                20
              }
            />

          ) : (

            <NoteCardExpandIcon
              size={
                20
              }
            />

          )}

        </Pressable>


        {filterOpen && (

          <View
            style={
              styles.dropdown
            }
          >

            <ScrollView
              style={
                styles.dropdownScroll
              }

              showsVerticalScrollIndicator={
                false
              }
            >

              <Pressable
                onPress={() =>
                  selectDay(
                    null,
                  )
                }

                style={[
                  styles.dropdownItem,

                  selectedDay ===
                    null &&
                    styles.dropdownItemActive,
                ]}
              >

                <Text
                  style={[
                    styles.dropdownItemText,

                    selectedDay ===
                      null &&
                      styles.dropdownItemTextActive,
                  ]}
                >
                  전체 경로
                </Text>

              </Pressable>


              {dayOptions.map(
                (
                  option,
                ) => {

                  const active =
                    option.dayNumber ===
                    selectedDay;


                  return (
                    <Pressable
                      key={
                        option.dayNumber
                      }

                      onPress={() =>
                        selectDay(
                          option.dayNumber,
                        )
                      }

                      style={[
                        styles.dropdownItem,

                        active &&
                          styles.dropdownItemActive,
                      ]}
                    >

                      <Text
                        style={[
                          styles.dropdownItemText,

                          active &&
                            styles.dropdownItemTextActive,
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


      {/* ============================================================= */}
      {/* Map */}
      {/* ============================================================= */}

      <View
        style={
          styles.mapArea
        }
      >

        {!KAKAO_JS_KEY ? (

          <View
            style={
              styles.mapMessage
            }
          >

            <Text
              style={
                styles.mapMessageText
              }
            >
              지도 키가 설정되지 않았어요.
            </Text>

          </View>

        ) : Platform.OS !==
          'web' ? (

          <View
            style={
              styles.mapMessage
            }
          >

            <Text
              style={
                styles.mapMessageText
              }
            >
              현재 지도 패널은 웹에서 지원돼요.
            </Text>

          </View>

        ) : (

          <>

            <View
              ref={
                mapContainerRef
              }

              style={
                styles.mapContainer
              }
            />


            {/* 확대 / 축소 */}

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
                    styles.zoomLabel
                  }
                >
                  +
                </Text>

              </Pressable>


              <View
                style={
                  styles.zoomDivider
                }
              />


              <Pressable
                onPress={() =>
                  zoomBy(
                    1,
                  )
                }

                style={
                  styles.zoomButton
                }
              >

                <Text
                  style={
                    styles.zoomLabel
                  }
                >
                  −
                </Text>

              </Pressable>

            </View>


            {!hasCoordinates && (

              <View
                style={
                  styles.mapMessageOverlay
                }

                pointerEvents="none"
              >

                <Text
                  style={
                    styles.mapMessageText
                  }
                >
                  {visibleStops.length ===
                  0
                    ? '이 날짜에는 일정이 없어요.'
                    : '위치 정보가 있는 일정이 없어요.'}
                </Text>

              </View>
            )}

          </>
        )}

      </View>


      {/* ============================================================= */}
      {/* Summary */}
      {/* ============================================================= */}

      <View
        style={
          styles.summaryBar
        }
      >

        <View
          style={
            styles.summaryItem
          }
        >

          <Text
            style={
              styles.summaryCaption
            }
          >
            장소
          </Text>


          <Text
            style={
              styles.summaryValue
            }
          >
            {visibleStops.length}곳
          </Text>

        </View>


        <View
          style={
            styles.summaryDivider
          }
        />


        <View
          style={
            styles.summaryItem
          }
        >

          <Text
            style={
              styles.summaryCaption
            }
          >
            예상 이동거리
          </Text>


          <Text
            style={
              styles.summaryValue
            }
          >
            {totalDistance.toFixed(
              1,
            )}{' '}
            km
          </Text>

        </View>

      </View>

    </View>
  );
}


// =============================================================================
// Styles
// =============================================================================

const styles = {

  // =========================================================================
  // Panel
  // =========================================================================

  panel: {
    width:
      360,

    height:
       520,

    /**
     * 완전한 흰색 대신 약 70% 투명도.
     */
    backgroundColor:
      'rgba(255, 255, 255, 0.52)',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.10)',

    borderRadius:
      12,

    padding:
      14,

    gap:
      12,

    boxShadow:
      '0px 4px 16px rgba(0, 31, 97, 0.10)',
  },


  // =========================================================================
  // Header
  // =========================================================================

  header: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,
  },


  title: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      15,

    color:
      Colors.primary,
  },


  closeButton: {
    width:
      26,

    height:
      26,

    borderRadius:
      13,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  closeButtonPressed: {
    backgroundColor:
      'rgba(234, 242, 255, 0.72)',
  },


  closeButtonText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      20,

    lineHeight:
      21,

    color:
      Colors.primaryMuted,
  },


  // =========================================================================
  // Filter
  // =========================================================================

  filterArea: {
    position:
      'relative' as const,

    zIndex:
      100,

    elevation:
      100,
  },


  filterButton: {
    width:
      '100%' as const,

    height:
      34,

    paddingLeft:
      12,

    paddingRight:
      8,

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.16)',

    borderRadius:
      8,

    backgroundColor:
      'rgba(255, 255, 255, 0.68)',

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,

    gap:
      8,
  },


  filterButtonOpen: {
    borderColor:
      Colors.primaryMuted,

    backgroundColor:
      'rgba(248, 250, 253, 0.88)',
  },


  filterButtonText: {
    flex:
      1,

    fontFamily:
      FontFamily.medium,

    fontSize:
      11,

    color:
      Colors.primary,
  },


  dropdown: {
    position:
      'absolute' as const,

    left:
      0,

    right:
      0,

    top:
      40,

    maxHeight:
      220,

    backgroundColor:
      'rgba(255, 255, 255, 0.94)',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.12)',

    borderRadius:
      9,

    overflow:
      'hidden' as const,

    boxShadow:
      '0px 5px 16px rgba(0, 31, 97, 0.14)',

    zIndex:
      101,

    elevation:
      101,
  },


  dropdownScroll: {
    maxHeight:
      220,
  },


  dropdownItem: {
    minHeight:
      38,

    paddingHorizontal:
      12,

    justifyContent:
      'center' as const,

    borderBottomWidth:
      1,

    borderBottomColor:
      'rgba(0, 31, 97, 0.06)',
  },


  dropdownItemActive: {
    backgroundColor:
      'rgba(234, 242, 255, 0.86)',
  },


  dropdownItemText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      11,

    color:
      Colors.textBody,
  },


  dropdownItemTextActive: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },


  // =========================================================================
  // Map
  // =========================================================================

  mapArea: {
    flex:
      1,

    minHeight:
      300,

    position:
      'relative' as const,

    borderRadius:
      9,

    overflow:
      'hidden' as const,

    backgroundColor:
      '#E7ECEF',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.10)',
  },


  mapContainer: {
    width:
      '100%' as const,

    height:
      '100%' as const,
  },


  mapMessage: {
    flex:
      1,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    padding:
      16,
  },


  mapMessageOverlay: {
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

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    backgroundColor:
      'rgba(255,255,255,0.68)',
  },


  mapMessageText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      11,

    textAlign:
      'center' as const,

    color:
      Colors.primaryMuted,
  },


  // =========================================================================
  // Zoom
  // =========================================================================

  zoomControls: {
    position:
      'absolute' as const,

    top:
      10,

    left:
      10,

    width:
      30,

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.16)',

    borderRadius:
      7,

    overflow:
      'hidden' as const,

    backgroundColor:
      'rgba(255, 255, 255, 0.65)',

    boxShadow:
      '0px 2px 8px rgba(0, 31, 97, 0.12)',
  },


  zoomButton: {
    width:
      30,

    height:
      30,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  zoomDivider: {
    height:
      1,

    backgroundColor:
      'rgba(0, 31, 97, 0.12)',
  },


  zoomLabel: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      17,

    color:
      Colors.primary,
  },


  // =========================================================================
  // Summary
  // =========================================================================

  summaryBar: {
    minHeight:
      44,

    flexDirection:
      'row' as const,

    alignItems:
      'stretch' as const,

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.10)',

    borderRadius:
      8,

    backgroundColor:
      'rgba(255, 255, 255, 0.52)',

    overflow:
      'hidden' as const,
  },


  summaryItem: {
    flex:
      1,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap:
      1,
  },


  summaryCaption: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      9,

    color:
      Colors.primaryMuted,
  },


  summaryValue: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      11,

    color:
      Colors.primary,
  },


  summaryDivider: {
    width:
      1,

    backgroundColor:
      'rgba(0, 31, 97, 0.10)',
  },
};