import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { Colors, FontFamily } from '@/constants/theme';

const ZOOM_MIN = 0.7;
const ZOOM_MAX = 1.6;
const ZOOM_STEP = 0.15;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

type Stop = {
  order: number;
  title: string;
  address: string;
};

const stops: Stop[] = [
  { order: 1, title: '인천 공항', address: '인천광역시 중구' },
  { order: 2, title: '나리타 공항', address: '치바현 나리타시' },
  { order: 3, title: '도쿄역 이동', address: '도쿄도 치요다구' },
  { order: 4, title: '로쿠린샤 도쿄역', address: '도쿄도 치요다구' },
  { order: 5, title: '몬토레 라 스루 긴자', address: '도쿄도 주오구' },
  { order: 6, title: '긴자', address: '도쿄도 주오구' },
];

// Pins layered over the static map placeholder, positioned to roughly match the
// route shown in the reference screenshot (no real map SDK is wired up yet).
const pins: { order: number; left: number; top: number; size?: number }[] = [
  { order: 1, left: 662, top: 313 },
  { order: 2, left: 744, top: 368 },
  { order: 3, left: 872, top: 412, size: 34 },
  { order: 4, left: 800, top: 533 },
  { order: 5, left: 806, top: 698 },
  { order: 6, left: 876, top: 700 },
];

function MapPin({
  order,
  left,
  top,
  size = 26,
  selected,
  onPress,
}: {
  order: number;
  left: number;
  top: number;
  size?: number;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        abs(left, top, size, size),
        {
          borderRadius: size / 2,
          backgroundColor: selected ? '#C0392B' : Colors.primary,
          borderWidth: selected ? 3 : 2,
          borderColor: Colors.white,
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}
    >
      <Text style={{ fontFamily: FontFamily.semiBold, fontSize: size >= 34 ? 15 : 12, color: Colors.white }}>
        {order}
      </Text>
    </Pressable>
  );
}

export default function MapScreen() {
  const [zoom, setZoom] = useState(1);
  const [selectedStop, setSelectedStop] = useState<number | null>(null);
  const [routeOpen, setRouteOpen] = useState(false);

  return (
    <AppShell activeRoute="/map" contentWidth={1343} contentHeight={954}>
      <View style={[abs(0, 0, 1343, 954), { pointerEvents: 'box-none' } as const]}>
        <Text style={[abs(168, 96), styles.pageTitle]}>지도</Text>
        <Text style={[abs(168, 146, 500, 24), styles.pageSubtitle]}>여행의 발자취를 따라 장소를 확인해 보세요</Text>

        <Text style={[abs(880, 195, 350, 28), styles.tripName]}>도쿄 여행 ⌄</Text>
        <Text style={[abs(880, 222, 350, 20), styles.tripDate]}>2026.07.11-07.15</Text>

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

          {stops.map((stop, index) => {
            const isSelected = selectedStop === stop.order;
            return (
              <Pressable
                key={stop.order}
                onPress={() => setSelectedStop(isSelected ? null : stop.order)}
                style={[abs(20, 68 + index * 80, 232, 68), isSelected && styles.stopRowSelected]}
              >
                <View style={[styles.stopBadge, isSelected && { backgroundColor: '#C0392B' }]}>
                  <Text style={styles.stopBadgeLabel}>{stop.order}</Text>
                </View>
                <View style={[abs(52, 0, 68, 58), { backgroundColor: Colors.placeholder, borderRadius: 4 }]} />
                <Text style={[abs(132, 6, 100, 20), styles.stopTitle]} numberOfLines={1}>
                  {stop.title}
                </Text>
                <Text style={[abs(132, 28, 100, 18), styles.stopAddress]} numberOfLines={1}>
                  {stop.address}
                </Text>
              </Pressable>
            );
          })}

          <View style={styles.panelFooter}>
            <Text style={styles.panelFooterLabel}>3개 명소</Text>
            <View style={styles.panelFooterDivider} />
            <Text style={styles.panelFooterLabel}>
              총 이동 거리 <Text style={{ fontFamily: FontFamily.semiBold }}>xxx km</Text>
            </Text>
          </View>
        </View>

        {/* Static map placeholder (no map SDK wired up yet) */}
        <View style={[abs(456, 272, 793, 525), styles.mapArea]}>
          <View style={styles.zoomControls}>
            <Pressable
              onPress={() => setZoom((z) => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)))}
              style={styles.zoomButton}
            >
              <Text style={styles.zoomButtonLabel}>+</Text>
            </Pressable>
            <Pressable
              onPress={() => setZoom((z) => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)))}
              style={[styles.zoomButton, { borderTopWidth: 1, borderTopColor: Colors.border }]}
            >
              <Text style={styles.zoomButtonLabel}>−</Text>
            </Pressable>
          </View>

          <View style={{ width: '100%', height: '100%', transform: [{ scale: zoom }] }}>
            {pins.map((pin) => (
              <MapPin
                key={pin.order}
                order={pin.order}
                left={pin.left - 456}
                top={pin.top - 272}
                size={pin.size}
                selected={selectedStop === pin.order}
                onPress={() => setSelectedStop(selectedStop === pin.order ? null : pin.order)}
              />
            ))}
            <Text style={[abs(872 - 456 + 40, 412 - 272 + 8), styles.pinLabel]}>도쿄</Text>
          </View>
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
  pinLabel: {
    position: 'absolute' as const,
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
  },
};
