import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { Colors, FontFamily } from '@/constants/theme';
import { getPlanner, type PlannerDetail, type PlannerWithDetails } from '@/lib/api/planner';
import { useActivePlannerId } from '@/lib/planner/activePlanner';

const KAKAO_JS_KEY = process.env.EXPO_PUBLIC_KAKAO_JS_KEY;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/** "2026-07-11" -> "2026.07.11" */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

/** 두 지점 사이 거리(km) — Haversine 공식 */
function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

// 카카오맵 JS SDK를 한 번만 불러오고, 로드가 끝나면(비동기라 kakao.maps.load 콜백까지 기다려야
// 실제 지도 클래스들을 쓸 수 있음) onReady를 불러줌. 이미 불러온 상태면 바로 onReady.
function useKakaoMapsSdk(onReady: () => void) {
  useEffect(() => {
    if (typeof document === 'undefined' || !KAKAO_JS_KEY) return;

    const w = window as any;
    if (w.kakao?.maps) {
      onReady();
      return;
    }

    const existing = document.getElementById('kakao-maps-sdk') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => w.kakao.maps.load(onReady));
      return;
    }

    const script = document.createElement('script');
    script.id = 'kakao-maps-sdk';
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_JS_KEY}&autoload=false`;
    script.async = true;
    script.onload = () => w.kakao.maps.load(onReady);
    document.head.appendChild(script);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** 순서 번호가 적힌 동그란 핀 — 기존 디자인 그대로, 카카오맵 CustomOverlay용 DOM 엘리먼트로 그림
 * (문자열 content 대신 엘리먼트를 써야 클릭 이벤트를 직접 붙일 수 있음) */
function createPinElement(order: number, selected: boolean, onClick: () => void) {
  const size = 26;
  const bg = selected ? '#C0392B' : Colors.primary;
  const borderW = selected ? 3 : 2;
  const el = document.createElement('div');
  el.style.cursor = 'pointer';
  el.innerHTML = `<div style="width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${bg};border:${borderW}px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.25);">
    <span style="font-family:${FontFamily.semiBold};font-size:12px;color:#fff;">${order}</span>
  </div>`;
  el.onclick = onClick;
  return el;
}

export default function MapScreen() {
  const router = useRouter();
  const [plannerId] = useActivePlannerId();
  const [planner, setPlanner] = useState<PlannerWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDetailId, setSelectedDetailId] = useState<number | null>(null);
  const [routeOpen, setRouteOpen] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const mapContainerRef = useRef<View>(null);
  const kakaoMapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  useKakaoMapsSdk(() => setSdkReady(true));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!plannerId) {
        setLoading(false);
        return;
      }
      try {
        const data = await getPlanner(plannerId);
        if (!cancelled) setPlanner(data);
      } catch (e) {
        if (!cancelled) setPlanner(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [plannerId]);

  const stops = useMemo(() => {
    const details = planner?.details ?? [];
    return [...details].sort((a, b) => a.dayNumber - b.dayNumber || a.travelOrder - b.travelOrder);
  }, [planner]);

  // 카카오맵 인스턴스를 만들고(최초 1회), stops나 선택 상태가 바뀔 때마다 마커/경로선을 새로 그림
  useEffect(() => {
    if (!sdkReady) return;
    const w = window as any;
    const container = mapContainerRef.current as unknown as HTMLElement | null;
    if (!container) return;

    try {
      if (!kakaoMapRef.current) {
        kakaoMapRef.current = new w.kakao.maps.Map(container, {
          center: new w.kakao.maps.LatLng(37.5665, 126.978), // 서울시청 — 마커 없을 때 기본 위치
          level: 8,
        });
      }
      const map = kakaoMapRef.current;

      overlaysRef.current.forEach((o) => o.setMap(null));
      overlaysRef.current = [];
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }

      const withCoords = stops.filter((s) => s.latitude != null && s.longitude != null);
      if (withCoords.length === 0) return;

      const bounds = new w.kakao.maps.LatLngBounds();
      const path: any[] = [];

      withCoords.forEach((stop, i) => {
        const pos = new w.kakao.maps.LatLng(stop.latitude!, stop.longitude!);
        bounds.extend(pos);
        path.push(pos);

        const el = createPinElement(i + 1, selectedDetailId === stop.detailId, () => {
          setSelectedDetailId((prev) => (prev === stop.detailId ? null : stop.detailId));
        });
        const overlay = new w.kakao.maps.CustomOverlay({ position: pos, content: el, yAnchor: 0.5, xAnchor: 0.5 });
        overlay.setMap(map);
        overlaysRef.current.push(overlay);
      });

      if (path.length > 1) {
        polylineRef.current = new w.kakao.maps.Polyline({
          path,
          strokeWeight: 3,
          strokeColor: Colors.primary,
          strokeOpacity: 0.8,
          strokeStyle: 'solid',
        });
        polylineRef.current.setMap(map);
      }

      map.setBounds(bounds);
    } catch (err) {
      console.error('카카오맵을 그리는 중 오류가 발생했어요:', err);
    }
  }, [sdkReady, stops, selectedDetailId]);

  // 왼쪽 목록에서 항목을 고르면 지도도 그 위치로 이동
  const focusStop = (stop: PlannerDetail) => {
    const isSelected = selectedDetailId === stop.detailId;
    setSelectedDetailId(isSelected ? null : stop.detailId);
    const w = window as any;
    if (!isSelected && kakaoMapRef.current && stop.latitude != null && stop.longitude != null) {
      kakaoMapRef.current.panTo(new w.kakao.maps.LatLng(stop.latitude, stop.longitude));
    }
  };

  const zoomBy = (delta: number) => {
    const map = kakaoMapRef.current;
    if (!map) return;
    const next = Math.min(14, Math.max(1, map.getLevel() + delta));
    map.setLevel(next);
  };

  const totalDistanceKm = useMemo(() => {
    const withCoords = stops.filter((s) => s.latitude != null && s.longitude != null);
    let total = 0;
    for (let i = 1; i < withCoords.length; i++) {
      total += distanceKm(
        { latitude: withCoords[i - 1].latitude!, longitude: withCoords[i - 1].longitude! },
        { latitude: withCoords[i].latitude!, longitude: withCoords[i].longitude! }
      );
    }
    return total;
  }, [stops]);

  if (!plannerId) {
    return (
      <AppShell activeRoute="/map" contentWidth={1343} contentHeight={954}>
        <Text style={[abs(168, 120, 700, 28), styles.pageSubtitle]}>아직 선택된 여행이 없어요</Text>
        <Pressable style={[abs(168, 164, 180, 36), styles.emptyLinkButton]} onPress={() => router.push('/trip-list')}>
          <Text style={styles.emptyLinkText}>여행 기록으로 가기</Text>
        </Pressable>
      </AppShell>
    );
  }

  if (loading) {
    return (
      <AppShell activeRoute="/map" contentWidth={1343} contentHeight={954}>
        <Text style={[abs(168, 120, 400, 28), styles.pageSubtitle]}>불러오는 중...</Text>
      </AppShell>
    );
  }

  if (!planner) {
    return (
      <AppShell activeRoute="/map" contentWidth={1343} contentHeight={954}>
        <Text style={[abs(168, 120, 500, 28), styles.pageSubtitle]}>여행 정보를 찾을 수 없어요.</Text>
      </AppShell>
    );
  }

  return (
    <AppShell activeRoute="/map" contentWidth={1343} contentHeight={954}>
      <View style={[abs(0, 0, 1343, 954), { pointerEvents: 'box-none' } as const]}>
        <Text style={[abs(168, 96), styles.pageTitle]}>지도</Text>
        <Text style={[abs(168, 146, 500, 24), styles.pageSubtitle]}>여행의 발자취를 따라 장소를 확인해 보세요</Text>

        <Text style={[abs(880, 195, 350, 28), styles.tripName]} numberOfLines={1}>
          {planner.title}
        </Text>
        <Text style={[abs(880, 222, 350, 20), styles.tripDate]}>
          {dot(planner.startDate)}-{dot(planner.endDate).slice(5)}
        </Text>

        {/* Left itinerary panel */}
        <View style={[abs(163, 222, 270, 575), styles.panel]}>
          <Pressable onPress={() => setRouteOpen((v) => !v)} style={styles.routePill}>
            <Text style={styles.routePillLabel}>전체 경로 {routeOpen ? '▲' : '⌄'}</Text>
          </Pressable>
          {routeOpen && (
            <View style={[abs(20, 50, 150, 34), styles.routeDropdown]}>
              <Text style={styles.routePillLabel}>전체 경로</Text>
            </View>
          )}

          {stops.length === 0 ? (
            <Text style={[abs(20, 68, 232, 40), styles.pageSubtitle]}>아직 일정이 없어요</Text>
          ) : (
            stops.map((stop, index) => {
              const isSelected = selectedDetailId === stop.detailId;
              return (
                <Pressable
                  key={stop.detailId}
                  onPress={() => focusStop(stop)}
                  style={[abs(20, 68 + index * 80, 232, 68), isSelected && styles.stopRowSelected]}
                >
                  <View style={[styles.stopBadge, isSelected && { backgroundColor: '#C0392B' }]}>
                    <Text style={styles.stopBadgeLabel}>{index + 1}</Text>
                  </View>
                  {stop.imageUrl ? (
                    <Image
                      source={{ uri: stop.imageUrl }}
                      style={[abs(52, 0, 68, 58), { borderRadius: 4 }]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[abs(52, 0, 68, 58), { backgroundColor: Colors.placeholder, borderRadius: 4 }]} />
                  )}
                  <Text style={[abs(132, 6, 100, 20), styles.stopTitle]} numberOfLines={1}>
                    {stop.placeName}
                  </Text>
                  <Text style={[abs(132, 28, 100, 18), styles.stopAddress]} numberOfLines={1}>
                    {stop.placeAddress}
                  </Text>
                </Pressable>
              );
            })
          )}

          <View style={styles.panelFooter}>
            <Text style={styles.panelFooterLabel}>{stops.length}개 명소</Text>
            <View style={styles.panelFooterDivider} />
            <Text style={styles.panelFooterLabel}>
              총 이동 거리 <Text style={{ fontFamily: FontFamily.semiBold }}>{totalDistanceKm.toFixed(1)} km</Text>
            </Text>
          </View>
        </View>

        {/* 실제 카카오맵 — SDK 로드/키 없으면 안내 문구, 로드되면 그 자리에 지도가 뜸 */}
        <View style={[abs(456, 272, 793, 525), styles.mapArea]}>
          {!KAKAO_JS_KEY ? (
            <Text style={[abs(0, 240, 793, 24), styles.pageSubtitle, { textAlign: 'center' }]}>
              지도 키가 설정되지 않았어요.
            </Text>
          ) : (
            <>
              <View ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
              <View style={styles.zoomControls}>
                <Pressable onPress={() => zoomBy(-1)} style={styles.zoomButton}>
                  <Text style={styles.zoomButtonLabel}>+</Text>
                </Pressable>
                <Pressable onPress={() => zoomBy(1)} style={[styles.zoomButton, { borderTopWidth: 1, borderTopColor: Colors.border }]}>
                  <Text style={styles.zoomButtonLabel}>−</Text>
                </Pressable>
              </View>
              {stops.every((s) => s.latitude == null || s.longitude == null) && (
                <Text style={[abs(0, 240, 793, 24), styles.pageSubtitle, { textAlign: 'center' }]} pointerEvents="none">
                  위치 정보가 있는 일정이 없어요
                </Text>
              )}
            </>
          )}
        </View>
      </View>
    </AppShell>
  );
}

const styles = {
  pageTitle: {
    fontFamily: FontFamily.logo,
    fontSize: 34,
    color: Colors.primary,
  },
  pageSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.textBody,
  },
  emptyLinkButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  emptyLinkText: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primary,
  },
  tripName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 22,
    color: Colors.primary,
    textAlign: 'right' as const,
  },
  tripDate: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.textBody,
    textAlign: 'right' as const,
  },
  panel: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.white,
  },
  routePill: {
    position: 'absolute' as const,
    left: 20,
    top: 18,
    height: 28,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  routeDropdown: {
    position: 'absolute' as const,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    boxShadow: '0px 4px 12px rgba(0, 31, 97, 0.12)',
    zIndex: 10,
  },
  stopRowSelected: {
    backgroundColor: '#EAF2FF',
    borderRadius: 8,
  },
  routePillLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
  },
  stopBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  stopBadgeLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: Colors.white,
  },
  stopTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.primary,
  },
  stopAddress: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textBody,
  },
  panelFooter: {
    position: 'absolute' as const,
    left: 20,
    top: 543,
    width: 232,
    height: 30,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
  },
  panelFooterLabel: {
    flex: 1,
    textAlign: 'center' as const,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
  },
  panelFooterDivider: {
    width: 1,
    height: '100%' as const,
    backgroundColor: Colors.border,
  },
  mapArea: {
    borderRadius: 8,
    backgroundColor: '#E7ECEF',
    overflow: 'hidden' as const,
  },
  zoomControls: {
    position: 'absolute' as const,
    left: 12,
    top: 12,
    width: 26,
    borderRadius: 4,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden' as const,
  },
  zoomButton: {
    height: 26,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  zoomButtonLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    color: Colors.primary,
  },
};
