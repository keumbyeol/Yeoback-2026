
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

type Props = {
  planner: PlannerWithDetails;
  onClose: () => void;
};

function parseIsoDate(iso: string) {
  const [year, month, day] = iso
    .split('-')
    .map(Number);

  return new Date(
    year,
    (month ?? 1) - 1,
    day ?? 1,
  );
}

function formatShortDate(date: Date) {
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, '0');

  const day = String(
    date.getDate(),
  ).padStart(2, '0');

  return `${month}.${day}`;
}

type DayOption = {
  dayNumber: number;
  label: string;
};

function buildDayOptions(
  startDate: string | null,
  endDate: string | null,
): DayOption[] {
  if (!startDate || !endDate) {
    return [];
  }

  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const result: DayOption[] = [];
  const cursor = new Date(start);

  let dayNumber = 1;

  while (cursor <= end) {
    result.push({
      dayNumber,
      label: `${dayNumber}일차 · ${formatShortDate(cursor)}`,
    });

    cursor.setDate(cursor.getDate() + 1);
    dayNumber += 1;
  }

  return result;
}

function distanceKm(
  a: {
    latitude: number;
    longitude: number;
  },
  b: {
    latitude: number;
    longitude: number;
  },
) {
  const R = 6371;

  const dLat =
    ((b.latitude - a.latitude) * Math.PI) / 180;

  const dLng =
    ((b.longitude - a.longitude) * Math.PI) / 180;

  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLng / 2) ** 2;

  return (
    R *
    2 *
    Math.atan2(
      Math.sqrt(h),
      Math.sqrt(1 - h),
    )
  );
}

function useKakaoMapsSdk(
  onReady: () => void,
) {
  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      typeof document === 'undefined' ||
      !KAKAO_JS_KEY
    ) {
      return;
    }

    const w = window as any;

    if (w.kakao?.maps) {
      w.kakao.maps.load(onReady);
      return;
    }

    const existing = document.getElementById(
      'kakao-maps-sdk',
    ) as HTMLScriptElement | null;

    if (existing) {
      const handleLoad = () => {
        if (w.kakao?.maps) {
          w.kakao.maps.load(onReady);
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

    const script = document.createElement('script');

    script.id = 'kakao-maps-sdk';
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`;
    script.async = true;

    script.onload = () => {
      if (w.kakao?.maps) {
        w.kakao.maps.load(onReady);
      }
    };

    document.head.appendChild(script);
  }, [onReady]);
}

function createPinElement(
  order: number,
  selected: boolean,
  onClick: () => void,
) {
  const size = selected ? 30 : 27;

  const background = selected
    ? '#C0392B'
    : Colors.primary;

  const element = document.createElement('div');

  element.style.cursor = 'pointer';

  element.innerHTML = `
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

  element.onclick = onClick;

  return element;
}

export function MapPlacePanel({
  planner,
  onClose,
}: Props) {
  const [selectedDay, setSelectedDay] =
    useState<number | null>(null);

  const [filterOpen, setFilterOpen] =
    useState(false);

  const [selectedDetailId, setSelectedDetailId] =
    useState<number | null>(null);

  const [sdkReady, setSdkReady] =
    useState(false);

  const mapContainerRef = useRef<View>(null);
  const kakaoMapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  useKakaoMapsSdk(() => {
    setSdkReady(true);
  });

  const allStops = useMemo(() => {
    return [...(planner.details ?? [])].sort(
      (a, b) =>
        (a.dayNumber ?? 1) -
          (b.dayNumber ?? 1) ||
        (a.travelOrder ?? 1) -
          (b.travelOrder ?? 1),
    );
  }, [planner.details]);

  const dayOptions = useMemo(
    () =>
      buildDayOptions(
        planner.startDate,
        planner.endDate,
      ),
    [planner.startDate, planner.endDate],
  );

  const visibleStops = useMemo(() => {
    if (selectedDay === null) {
      return allStops;
    }

    return allStops.filter(
      (stop) => stop.dayNumber === selectedDay,
    );
  }, [allStops, selectedDay]);

  const filterLabel = useMemo(() => {
    if (selectedDay === null) {
      return '전체 경로';
    }

    return (
      dayOptions.find(
        (item) => item.dayNumber === selectedDay,
      )?.label ?? `${selectedDay}일차`
    );
  }, [dayOptions, selectedDay]);

  const selectDay = (
    dayNumber: number | null,
  ) => {
    setSelectedDay(dayNumber);
    setSelectedDetailId(null);
    setFilterOpen(false);
  };

  useEffect(() => {
    if (
      !sdkReady ||
      Platform.OS !== 'web'
    ) {
      return;
    }

    const w = window as any;

    const container =
      mapContainerRef.current as unknown as
        | HTMLElement
        | null;

    if (!container) {
      return;
    }

    try {
      if (!kakaoMapRef.current) {
        kakaoMapRef.current =
          new w.kakao.maps.Map(container, {
            center: new w.kakao.maps.LatLng(
              37.5665,
              126.978,
            ),
            level: 8,
          });
      }

      const map = kakaoMapRef.current;

      map.relayout();

      overlaysRef.current.forEach((overlay) => {
        overlay.setMap(null);
      });

      overlaysRef.current = [];

      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }

      const withCoords = visibleStops.filter(
        (stop) =>
          stop.latitude != null &&
          stop.longitude != null,
      );

      if (withCoords.length === 0) {
        return;
      }

      const bounds =
        new w.kakao.maps.LatLngBounds();

      const path: any[] = [];

      withCoords.forEach((stop, index) => {
        const position =
          new w.kakao.maps.LatLng(
            stop.latitude!,
            stop.longitude!,
          );

        bounds.extend(position);
        path.push(position);

        const element = createPinElement(
          index + 1,
          selectedDetailId === stop.detailId,
          () => {
            setSelectedDetailId((current) =>
              current === stop.detailId
                ? null
                : stop.detailId,
            );

            map.panTo(position);
          },
        );

        const overlay =
          new w.kakao.maps.CustomOverlay({
            position,
            content: element,
            xAnchor: 0.5,
            yAnchor: 0.5,
          });

        overlay.setMap(map);
        overlaysRef.current.push(overlay);
      });

      if (path.length > 1) {
        polylineRef.current =
          new w.kakao.maps.Polyline({
            path,
            strokeWeight: 3,
            strokeColor: Colors.primary,
            strokeOpacity: 0.78,
            strokeStyle: 'solid',
          });

        polylineRef.current.setMap(map);
      }

      map.setBounds(bounds);
    } catch (error) {
      console.error(
        '지도 패널 렌더링 실패:',
        error,
      );
    }
  }, [
    sdkReady,
    visibleStops,
    selectedDetailId,
  ]);

  const zoomBy = (delta: number) => {
    const map = kakaoMapRef.current;

    if (!map) {
      return;
    }

    const nextLevel = Math.min(
      14,
      Math.max(
        1,
        map.getLevel() + delta,
      ),
    );

    map.setLevel(nextLevel);
  };

  const totalDistance = useMemo(() => {
    const withCoords = visibleStops.filter(
      (stop) =>
        stop.latitude != null &&
        stop.longitude != null,
    );

    let total = 0;

    for (
      let index = 1;
      index < withCoords.length;
      index++
    ) {
      total += distanceKm(
        {
          latitude:
            withCoords[index - 1].latitude!,
          longitude:
            withCoords[index - 1].longitude!,
        },
        {
          latitude: withCoords[index].latitude!,
          longitude: withCoords[index].longitude!,
        },
      );
    }

    return total;
  }, [visibleStops]);

  const hasCoordinates = visibleStops.some(
    (stop) =>
      stop.latitude != null &&
      stop.longitude != null,
  );

  return (
    <View
      className="h-[520px] w-[360px] gap-3 rounded-[12px] border p-[14px]"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.52)',
        borderColor: 'rgba(0, 31, 97, 0.10)',
        boxShadow:
          '0px 4px 16px rgba(0, 31, 97, 0.10)',
      }}
    >
      <View className="flex-row items-center justify-between">
        <Text
          className="font-pretendard-semibold text-[15px]"
          style={{ color: Colors.primary }}
        >
          지도 & 장소
        </Text>

        <Pressable
          onPress={onClose}
          hitSlop={8}
          className="h-[26px] w-[26px] items-center justify-center rounded-full"
          style={({ pressed }) =>
            pressed
              ? {
                  backgroundColor:
                    'rgba(234, 242, 255, 0.72)',
                }
              : undefined
          }
        >
          <Text
            className="font-pretendard text-[20px] leading-[21px]"
            style={{
              color: Colors.primaryMuted,
            }}
          >
            ×
          </Text>
        </Pressable>
      </View>

      <View
        className="relative z-[100]"
        style={{ elevation: 100 }}
      >
        <Pressable
          onPress={() =>
            setFilterOpen((current) => !current)
          }
          className="h-[34px] w-full flex-row items-center justify-between gap-2 rounded-[8px] border pl-3 pr-2"
          style={{
            borderColor: filterOpen
              ? Colors.primaryMuted
              : 'rgba(0, 31, 97, 0.16)',
            backgroundColor: filterOpen
              ? 'rgba(248, 250, 253, 0.88)'
              : 'rgba(255, 255, 255, 0.68)',
          }}
        >
          <Text
            className="flex-1 font-pretendard-medium text-[11px]"
            style={{ color: Colors.primary }}
            numberOfLines={1}
          >
            {filterLabel}
          </Text>

          {filterOpen ? (
            <NoteCardCollapseIcon size={20} />
          ) : (
            <NoteCardExpandIcon size={20} />
          )}
        </Pressable>

        {filterOpen && (
          <View
            className="absolute left-0 right-0 top-10 z-[101] max-h-[220px] overflow-hidden rounded-[9px] border"
            style={{
              backgroundColor:
                'rgba(255, 255, 255, 0.94)',
              borderColor:
                'rgba(0, 31, 97, 0.12)',
              boxShadow:
                '0px 5px 16px rgba(0, 31, 97, 0.14)',
              elevation: 101,
            }}
          >
            <ScrollView
              className="max-h-[220px]"
              showsVerticalScrollIndicator={false}
            >
              <Pressable
                onPress={() => selectDay(null)}
                className="min-h-[38px] justify-center border-b px-3"
                style={{
                  borderBottomColor:
                    'rgba(0, 31, 97, 0.06)',
                  backgroundColor:
                    selectedDay === null
                      ? 'rgba(234, 242, 255, 0.86)'
                      : undefined,
                }}
              >
                <Text
                  className={`text-[11px] ${
                    selectedDay === null
                      ? 'font-pretendard-semibold'
                      : 'font-pretendard'
                  }`}
                  style={{
                    color:
                      selectedDay === null
                        ? Colors.primary
                        : Colors.textBody,
                  }}
                >
                  전체 경로
                </Text>
              </Pressable>

              {dayOptions.map((option) => {
                const active =
                  option.dayNumber === selectedDay;

                return (
                  <Pressable
                    key={option.dayNumber}
                    onPress={() =>
                      selectDay(option.dayNumber)
                    }
                    className="min-h-[38px] justify-center border-b px-3"
                    style={{
                      borderBottomColor:
                        'rgba(0, 31, 97, 0.06)',
                      backgroundColor: active
                        ? 'rgba(234, 242, 255, 0.86)'
                        : undefined,
                    }}
                  >
                    <Text
                      className={`text-[11px] ${
                        active
                          ? 'font-pretendard-semibold'
                          : 'font-pretendard'
                      }`}
                      style={{
                        color: active
                          ? Colors.primary
                          : Colors.textBody,
                      }}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}
      </View>

      <View
        className="relative min-h-[300px] flex-1 overflow-hidden rounded-[9px] border bg-[#E7ECEF]"
        style={{
          borderColor: 'rgba(0, 31, 97, 0.10)',
        }}
      >
        {!KAKAO_JS_KEY ? (
          <View className="flex-1 items-center justify-center p-4">
            <Text
              className="text-center font-pretendard text-[11px]"
              style={{ color: Colors.primaryMuted }}
            >
              지도 키가 설정되지 않았어요.
            </Text>
          </View>
        ) : Platform.OS !== 'web' ? (
          <View className="flex-1 items-center justify-center p-4">
            <Text
              className="text-center font-pretendard text-[11px]"
              style={{ color: Colors.primaryMuted }}
            >
              현재 지도 패널은 웹에서 지원돼요.
            </Text>
          </View>
        ) : (
          <>
            <View
              ref={mapContainerRef}
              className="h-full w-full"
            />

            <View
              className="absolute left-[10px] top-[10px] w-[30px] overflow-hidden rounded-[7px] border"
              style={{
                borderColor:
                  'rgba(0, 31, 97, 0.16)',
                backgroundColor:
                  'rgba(255, 255, 255, 0.65)',
                boxShadow:
                  '0px 2px 8px rgba(0, 31, 97, 0.12)',
              }}
            >
              <Pressable
                onPress={() => zoomBy(-1)}
                className="h-[30px] w-[30px] items-center justify-center"
              >
                <Text
                  className="font-pretendard-medium text-[17px]"
                  style={{ color: Colors.primary }}
                >
                  +
                </Text>
              </Pressable>

              <View
                className="h-px"
                style={{
                  backgroundColor:
                    'rgba(0, 31, 97, 0.12)',
                }}
              />

              <Pressable
                onPress={() => zoomBy(1)}
                className="h-[30px] w-[30px] items-center justify-center"
              >
                <Text
                  className="font-pretendard-medium text-[17px]"
                  style={{ color: Colors.primary }}
                >
                  −
                </Text>
              </Pressable>
            </View>

            {!hasCoordinates && (
              <View
                pointerEvents="none"
                className="absolute inset-0 items-center justify-center"
                style={{
                  backgroundColor:
                    'rgba(255,255,255,0.68)',
                }}
              >
                <Text
                  className="text-center font-pretendard text-[11px]"
                  style={{
                    color: Colors.primaryMuted,
                  }}
                >
                  {visibleStops.length === 0
                    ? '이 날짜에는 일정이 없어요.'
                    : '위치 정보가 있는 일정이 없어요.'}
                </Text>
              </View>
            )}
          </>
        )}
      </View>

      <View
        className="min-h-[44px] flex-row items-stretch overflow-hidden rounded-[8px] border"
        style={{
          borderColor: 'rgba(0, 31, 97, 0.10)',
          backgroundColor:
            'rgba(255, 255, 255, 0.52)',
        }}
      >
        <View className="flex-1 items-center justify-center gap-px">
          <Text
            className="font-pretendard text-[9px]"
            style={{ color: Colors.primaryMuted }}
          >
            장소
          </Text>

          <Text
            className="font-pretendard-semibold text-[11px]"
            style={{ color: Colors.primary }}
          >
            {visibleStops.length}곳
          </Text>
        </View>

        <View
          className="w-px"
          style={{
            backgroundColor:
              'rgba(0, 31, 97, 0.10)',
          }}
        />

        <View className="flex-1 items-center justify-center gap-px">
          <Text
            className="font-pretendard text-[9px]"
            style={{ color: Colors.primaryMuted }}
          >
            예상 이동거리
          </Text>

          <Text
            className="font-pretendard-semibold text-[11px]"
            style={{ color: Colors.primary }}
          >
            {totalDistance.toFixed(1)} km
          </Text>
        </View>
      </View>
    </View>
  );
}
