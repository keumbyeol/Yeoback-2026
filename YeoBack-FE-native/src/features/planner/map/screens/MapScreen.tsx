
import { useRouter } from 'expo-router';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  NoteCardCollapseIcon,
  NoteCardExpandIcon,
} from '@/features/planner/tool/components/icons';
import { AppShell } from '@/common/components/layout/AppShell';
import { Colors, FontFamily } from '@/constants/theme';
import {
  getPlanner,
  type PlannerDetail,
  type PlannerWithDetails,
} from '@/api/planner';
import {
  useActivePlannerId,
} from '@/features/planner/hooks/useActivePlanner';

const KAKAO_JS_KEY = process.env.EXPO_PUBLIC_KAKAO_JS_KEY;

const dot = (iso?: string | null) =>
  iso ? iso.replaceAll('-', '.') : '';

function parseIsoDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function formatShortDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}.${day}`;
}

function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLng / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

type DayFilterOption = {
  dayNumber: number;
  label: string;
};

function buildDayOptions(
  startDate: string | null,
  endDate: string | null,
): DayFilterOption[] {
  if (!startDate || !endDate) return [];

  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const result: DayFilterOption[] = [];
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

function useKakaoMapsSdk(onReady: () => void) {
  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      typeof document === 'undefined' ||
      !KAKAO_JS_KEY
    ) {
      return;
    }

    let cancelled = false;
    const w = window as any;

    const ready = () => {
      if (cancelled) return;

      if (w.kakao?.maps?.load) {
        w.kakao.maps.load(() => {
          if (!cancelled) onReady();
        });
      }
    };

    if (w.kakao?.maps) {
      ready();
      return;
    }

    const existing = document.getElementById(
      'kakao-maps-sdk',
    ) as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener('load', ready);

      return () => {
        cancelled = true;
        existing.removeEventListener('load', ready);
      };
    }

    const script = document.createElement('script');
    script.id = 'kakao-maps-sdk';
    script.src =
      `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`;
    script.async = true;
    script.addEventListener('load', ready);
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener('load', ready);
    };
  }, [onReady]);
}

function createPinElement(
  order: number,
  selected: boolean,
  onClick: () => void,
) {
  const size = 26;
  const bg = selected ? '#C0392B' : Colors.primary;
  const borderW = selected ? 3 : 2;

  const el = document.createElement('div');
  el.style.cursor = 'pointer';

  const circle = document.createElement('div');
  Object.assign(circle.style, {
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: `${size / 2}px`,
    background: bg,
    border: `${borderW}px solid #fff`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
    boxSizing: 'border-box',
  });

  const label = document.createElement('span');
  label.textContent = String(order);
  Object.assign(label.style, {
    fontFamily: FontFamily.semiBold,
    fontSize: '12px',
    color: '#fff',
  });

  circle.appendChild(label);
  el.appendChild(circle);
  el.onclick = onClick;

  return el;
}

export default function MapScreen() {
  const router = useRouter();
  const { width: winW } = useWindowDimensions();
  const isMobile = winW < 768;

  const [plannerId] = useActivePlannerId();
  const [planner, setPlanner] =
    useState<PlannerWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDetailId, setSelectedDetailId] =
    useState<number | null>(null);
  const [selectedDay, setSelectedDay] =
    useState<number | null>(null);
  const [routeOpen, setRouteOpen] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);

  const mapContainerRef = useRef<View>(null);
  const kakaoMapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  const handleSdkReady = useCallback(() => {
    setSdkReady(true);
  }, []);

  useKakaoMapsSdk(handleSdkReady);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setPlanner(null);
    setSelectedDay(null);
    setSelectedDetailId(null);

    const loadPlanner = async () => {
      if (!plannerId) {
        setLoading(false);
        return;
      }

      try {
        const data = await getPlanner(plannerId);

        if (!cancelled) {
          setPlanner(data);
        }
      } catch (error) {
        console.error('지도 planner 조회 실패:', error);

        if (!cancelled) {
          setPlanner(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadPlanner();

    return () => {
      cancelled = true;
    };
  }, [plannerId]);

  const allStops = useMemo(() => {
    return [...(planner?.details ?? [])].sort(
      (a, b) =>
        a.dayNumber - b.dayNumber ||
        a.travelOrder - b.travelOrder,
    );
  }, [planner]);

  const dayOptions = useMemo(
    () =>
      buildDayOptions(
        planner?.startDate ?? null,
        planner?.endDate ?? null,
      ),
    [planner?.startDate, planner?.endDate],
  );

  const visibleStops = useMemo(() => {
    if (selectedDay === null) return allStops;

    return allStops.filter(
      (stop) => stop.dayNumber === selectedDay,
    );
  }, [allStops, selectedDay]);

  const selectedRouteLabel = useMemo(() => {
    if (selectedDay === null) return '전체 경로';

    return (
      dayOptions.find(
        (option) => option.dayNumber === selectedDay,
      )?.label ?? `${selectedDay}일차`
    );
  }, [selectedDay, dayOptions]);

  const selectDayFilter = (dayNumber: number | null) => {
    setSelectedDay(dayNumber);
    setSelectedDetailId(null);
    setRouteOpen(false);
  };

  const totalDistanceKm = useMemo(() => {
    const withCoords = visibleStops.filter(
      (stop) =>
        stop.latitude != null &&
        stop.longitude != null,
    );

    let total = 0;

    for (let i = 1; i < withCoords.length; i++) {
      total += distanceKm(
        {
          latitude: withCoords[i - 1].latitude!,
          longitude: withCoords[i - 1].longitude!,
        },
        {
          latitude: withCoords[i].latitude!,
          longitude: withCoords[i].longitude!,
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

  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      !sdkReady ||
      !planner
    ) {
      return;
    }

    const w = window as any;
    const container = mapContainerRef.current as
      | unknown
      | HTMLElement
      | null;

    if (!container || !w.kakao?.maps) return;

    try {
      if (!kakaoMapRef.current) {
        kakaoMapRef.current = new w.kakao.maps.Map(
          container,
          {
            center: new w.kakao.maps.LatLng(
              37.5665,
              126.978,
            ),
            level: 8,
          },
        );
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

      if (withCoords.length === 0) return;

      const bounds = new w.kakao.maps.LatLngBounds();
      const path: any[] = [];

      withCoords.forEach((stop, index) => {
        const position = new w.kakao.maps.LatLng(
          stop.latitude!,
          stop.longitude!,
        );

        bounds.extend(position);
        path.push(position);

        const element = createPinElement(
          index + 1,
          selectedDetailId === stop.detailId,
          () => {
            setSelectedDetailId((previous) =>
              previous === stop.detailId
                ? null
                : stop.detailId,
            );
          },
        );

        const overlay = new w.kakao.maps.CustomOverlay({
          position,
          content: element,
          yAnchor: 0.5,
          xAnchor: 0.5,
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
            strokeOpacity: 0.8,
            strokeStyle: 'solid',
          });

        polylineRef.current.setMap(map);
      }

      map.setBounds(bounds);
    } catch (error) {
      console.error(
        '카카오맵을 그리는 중 오류가 발생했어요:',
        error,
      );
    }
  }, [
    sdkReady,
    planner,
    visibleStops,
    selectedDetailId,
    winW,
  ]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const map = kakaoMapRef.current;
    if (!map) return;

    const frame = requestAnimationFrame(() => {
      map.relayout();
    });

    return () => cancelAnimationFrame(frame);
  }, [isMobile, winW]);

  useEffect(() => {
    return () => {
      overlaysRef.current.forEach((overlay) => {
        overlay.setMap(null);
      });
      overlaysRef.current = [];

      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }

      kakaoMapRef.current = null;
    };
  }, []);

  const focusStop = (stop: PlannerDetail) => {
    const isSelected =
      selectedDetailId === stop.detailId;

    setSelectedDetailId(
      isSelected ? null : stop.detailId,
    );

    if (
      Platform.OS === 'web' &&
      !isSelected &&
      kakaoMapRef.current &&
      stop.latitude != null &&
      stop.longitude != null
    ) {
      const w = window as any;

      kakaoMapRef.current.panTo(
        new w.kakao.maps.LatLng(
          stop.latitude,
          stop.longitude,
        ),
      );
    }
  };

  const zoomBy = (delta: number) => {
    const map = kakaoMapRef.current;
    if (!map) return;

    const next = Math.min(
      14,
      Math.max(1, map.getLevel() + delta),
    );

    map.setLevel(next);
  };

  if (!plannerId) {
    return (
      <AppShell
        activeRoute="/planner/map/map"
        mode="planner"
        flexContent
      >
        <View className="flex-1 items-start gap-4 p-5 tablet:p-8">
          <Text
            className="font-pretendard text-[15px] tablet:text-[17px]"
            style={{ color: Colors.textBody }}
          >
            아직 선택된 여행이 없어요
          </Text>

          <Pressable
            onPress={() => router.push('/global/trips')}
            className="h-9 min-w-[180px] items-center justify-center rounded-2xl border px-4"
            style={{ borderColor: Colors.primaryMuted }}
          >
            <Text
              className="font-pretendard-light text-[13px]"
              style={{ color: Colors.primary }}
            >
              여행 기록으로 가기
            </Text>
          </Pressable>
        </View>
      </AppShell>
    );
  }

  if (loading || !planner) {
    return (
      <AppShell
        activeRoute="/planner/map/map"
        mode="planner"
        flexContent
      >
        <View className="flex-1 items-center justify-center gap-3 p-5">
          {loading && (
            <ActivityIndicator
              size="large"
              color={Colors.primary}
            />
          )}

          <Text
            className="text-center font-pretendard text-[15px]"
            style={{ color: Colors.textBody }}
          >
            {loading
              ? '불러오는 중...'
              : '여행 정보를 찾을 수 없어요.'}
          </Text>
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell
      activeRoute="/planner/map/map"
      mode="planner"
      flexContent
    >
      <View className="min-h-0 w-full flex-1 gap-5 p-4 tablet:p-6 desktop:p-8">
        {/* 헤더 */}
        <View
          className={
            isMobile
              ? 'w-full gap-3'
              : 'w-full flex-row items-start justify-between gap-5'
          }
        >
          <View className="min-w-0 flex-1">
            <Text
              className="font-pretendard-logo text-[28px] tablet:text-[34px]"
              style={{
                color: Colors.primary,
                fontFamily: FontFamily.logo,
              }}
            >
              지도
            </Text>

            <Text
              className="mt-2 font-pretendard text-[13px] tablet:text-[17px]"
              style={{ color: Colors.textBody }}
            >
              여행의 발자취를 따라 장소를 확인해 보세요
            </Text>
          </View>

          <View
            className={
              isMobile
                ? 'min-w-0 items-start'
                : 'min-w-0 max-w-[45%] items-end'
            }
          >
            <Text
              numberOfLines={1}
              className="font-pretendard-semibold text-[18px] tablet:text-[22px]"
              style={{ color: Colors.primary }}
            >
              {planner.title}
            </Text>

            <Text
              className="mt-1 font-pretendard text-[13px] tablet:text-[15px]"
              style={{ color: Colors.textBody }}
            >
              {dot(planner.startDate)}
              {' - '}
              {dot(planner.endDate).slice(5)}
            </Text>
          </View>
        </View>

        {/* 본문 */}
        <View
          className={
            isMobile
              ? 'min-h-0 w-full flex-1 flex-col gap-4'
              : 'min-h-0 w-full flex-1 flex-row gap-6'
          }
        >
          {/* 일정 목록 패널 */}
          <View
            className={
              isMobile
                ? 'z-20 h-[280px] w-full shrink-0 gap-3 rounded-xl border bg-white pb-4 pt-4'
                : 'z-20 min-h-0 w-[270px] shrink-0 gap-3 rounded-xl border bg-white pb-5 pt-4'
            }
            style={{
              borderColor: Colors.border,
            }}
          >
            {/* 날짜 필터 */}
            <View className="relative z-50 px-5">
              <Pressable
                onPress={() => setRouteOpen((value) => !value)}
                accessibilityRole="button"
                accessibilityLabel="날짜별 경로 선택"
                className="h-8 max-w-[210px] min-w-[150px] flex-row items-center justify-between gap-2 rounded-full border bg-white px-3"
                style={{
                  borderColor: routeOpen
                    ? Colors.primaryMuted
                    : Colors.border,
                  backgroundColor: routeOpen
                    ? '#F8FAFD'
                    : Colors.white,
                }}
              >
                <Text
                  numberOfLines={1}
                  className="min-w-0 shrink font-pretendard-medium text-[13px]"
                  style={{ color: Colors.primary }}
                >
                  {selectedRouteLabel}
                </Text>

                {routeOpen ? (
                  <NoteCardCollapseIcon size={22} />
                ) : (
                  <NoteCardExpandIcon size={22} />
                )}
              </Pressable>

              {routeOpen && (
                <View
                  className="absolute left-5 top-[38px] z-50 max-h-[220px] w-[190px] overflow-hidden rounded-xl border bg-white"
                  style={{
                    borderColor: Colors.border,
                    boxShadow:
                      '0px 6px 18px rgba(0, 31, 97, 0.15)',
                    elevation: 20,
                  }}
                >
                  <ScrollView
                    className="max-h-[220px]"
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled
                  >
                    <Pressable
                      onPress={() => selectDayFilter(null)}
                      className={`min-h-[38px] justify-center border-b border-[#EEF2F7] px-3.5 ${
                        selectedDay === null
                          ? 'bg-[#EAF2FF]'
                          : 'bg-white'
                      }`}
                    >
                      <Text
                        className={
                          selectedDay === null
                            ? 'font-pretendard-semibold text-[13px]'
                            : 'font-pretendard text-[13px]'
                        }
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
                        selectedDay === option.dayNumber;

                      return (
                        <Pressable
                          key={option.dayNumber}
                          onPress={() =>
                            selectDayFilter(option.dayNumber)
                          }
                          className={`min-h-[38px] justify-center border-b border-[#EEF2F7] px-3.5 ${
                            active
                              ? 'bg-[#EAF2FF]'
                              : 'bg-white'
                          }`}
                        >
                          <Text
                            className={
                              active
                                ? 'font-pretendard-semibold text-[13px]'
                                : 'font-pretendard text-[13px]'
                            }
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

            {/* 장소 목록 */}
            <ScrollView
              className="z-0 min-h-0 flex-1"
              contentContainerStyle={{
                paddingHorizontal: 20,
                gap: 12,
                paddingBottom: 8,
              }}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
            >
              {visibleStops.length === 0 ? (
                <Text
                  className="py-6 text-center font-pretendard text-[13px]"
                  style={{ color: Colors.primaryMuted }}
                >
                  이 날짜에는 등록된 일정이 없어요
                </Text>
              ) : (
                visibleStops.map((stop, index) => {
                  const isSelected =
                    selectedDetailId === stop.detailId;

                  return (
                    <Pressable
                      key={stop.detailId}
                      onPress={() => focusStop(stop)}
                      className={`min-h-[68px] w-full flex-row items-center gap-3 rounded-lg p-1 ${
                        isSelected
                          ? 'bg-[#EAF2FF]'
                          : 'bg-transparent'
                      }`}
                    >
                      <View
                        className="h-6 w-6 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: isSelected
                            ? '#C0392B'
                            : Colors.primary,
                        }}
                      >
                        <Text
                          className="font-pretendard-semibold text-[12px]"
                          style={{ color: Colors.white }}
                        >
                          {index + 1}
                        </Text>
                      </View>

                      {stop.imageUrl ? (
                        <Image
                          source={{ uri: stop.imageUrl }}
                          className="h-[58px] w-[68px] shrink-0 rounded"
                          resizeMode="cover"
                        />
                      ) : (
                        <View
                          className="h-[58px] w-[68px] shrink-0 rounded"
                          style={{
                            backgroundColor: Colors.placeholder,
                          }}
                        />
                      )}

                      <View className="min-w-0 flex-1 gap-1.5">
                        <Text
                          numberOfLines={1}
                          className="font-pretendard-medium text-[15px]"
                          style={{ color: Colors.primary }}
                        >
                          {stop.placeName}
                        </Text>

                        <Text
                          numberOfLines={1}
                          className="font-pretendard text-[12px]"
                          style={{ color: Colors.textBody }}
                        >
                          {stop.placeAddress}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>

            {/* 패널 하단 요약 */}
            <View
              className="mx-5 h-[34px] shrink-0 flex-row items-center overflow-hidden rounded-md border"
              style={{ borderColor: Colors.border }}
            >
              <Text
                className="min-w-0 flex-1 text-center font-pretendard text-[12px] tablet:text-[13px]"
                style={{ color: Colors.primary }}
              >
                {visibleStops.length}개 명소
              </Text>

              <View
                className="h-full w-px"
                style={{ backgroundColor: Colors.border }}
              />

              <Text
                numberOfLines={1}
                className="min-w-0 flex-1 text-center font-pretendard text-[12px] tablet:text-[13px]"
                style={{ color: Colors.primary }}
              >
                총 이동 거리{' '}
                <Text className="font-pretendard-semibold">
                  {totalDistanceKm.toFixed(1)} km
                </Text>
              </Text>
            </View>
          </View>

          {/* 지도 영역 */}
          <View
            className={
              isMobile
                ? 'relative min-h-[280px] w-full flex-1 overflow-hidden rounded-lg bg-[#E7ECEF]'
                : 'relative min-h-[300px] min-w-0 flex-1 overflow-hidden rounded-lg bg-[#E7ECEF]'
            }
          >
            {Platform.OS !== 'web' ? (
              <View className="flex-1 items-center justify-center px-5">
                <Text
                  className="text-center font-pretendard text-[14px]"
                  style={{ color: Colors.textBody }}
                >
                  현재 지도는 웹 환경에서 지원돼요.
                </Text>
              </View>
            ) : !KAKAO_JS_KEY ? (
              <View className="flex-1 items-center justify-center px-5">
                <Text
                  className="text-center font-pretendard text-[14px]"
                  style={{ color: Colors.textBody }}
                >
                  지도 키가 설정되지 않았어요.
                </Text>
              </View>
            ) : (
              <>
                <View
                  ref={mapContainerRef}
                  className="h-full w-full"
                />

                {/* 확대 / 축소 */}
                <View
                  className="absolute left-3 top-3 z-10 w-[30px] overflow-hidden rounded border bg-white"
                  style={{ borderColor: Colors.border }}
                >
                  <Pressable
                    onPress={() => zoomBy(-1)}
                    accessibilityRole="button"
                    accessibilityLabel="지도 확대"
                    className="h-[30px] items-center justify-center"
                  >
                    <Text
                      className="font-pretendard-medium text-[18px]"
                      style={{ color: Colors.primary }}
                    >
                      +
                    </Text>
                  </Pressable>

                  <View
                    className="h-px w-full"
                    style={{
                      backgroundColor: Colors.border,
                    }}
                  />

                  <Pressable
                    onPress={() => zoomBy(1)}
                    accessibilityRole="button"
                    accessibilityLabel="지도 축소"
                    className="h-[30px] items-center justify-center"
                  >
                    <Text
                      className="font-pretendard-medium text-[18px]"
                      style={{ color: Colors.primary }}
                    >
                      −
                    </Text>
                  </Pressable>
                </View>

                {!hasCoordinates && (
                  <View
                    pointerEvents="none"
                    className="absolute inset-0 items-center justify-center px-5"
                  >
                    <Text
                      className="text-center font-pretendard text-[14px]"
                      style={{ color: Colors.textBody }}
                    >
                      {visibleStops.length === 0
                        ? '이 날짜에는 등록된 일정이 없어요'
                        : '위치 정보가 있는 일정이 없어요'}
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
