import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { AvatarPicker } from '@/components/common/AvatarPicker';
import { IconBriefcase, IconFileText, IconGear, IconMoreHorizontal } from '@/components/common/Icons';
import { GuideCard } from '@/components/mypage/GuideCard';
import { Colors, FontFamily } from '@/constants/theme';
import { getMyPlanners, type Planner } from '@/lib/api/planner';
import { setActivePlannerIdImmediate, useActivePlannerId } from '@/lib/planner/activePlanner';
import { useAuth } from '@/lib/auth/AuthContext';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const MUTED_GRAY = '#9C9C9C';
const TRIP_CARD_W = 300;
const TRIP_CARD_GAP = 16;
const TRIP_CARDS_VISIBLE = 3;
const TRIP_SCROLL_W = TRIP_CARDS_VISIBLE * TRIP_CARD_W + (TRIP_CARDS_VISIBLE - 1) * TRIP_CARD_GAP;

/** "2026-07-11" -> "2026.07.11" */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

export default function MyPageScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [activePlannerId] = useActivePlannerId();
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [planners, setPlanners] = useState<Planner[]>([]);
  const tripScrollRef = useRef<ScrollView>(null);
  const [tripScrollX, setTripScrollX] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyPlanners();
        if (!cancelled) setPlanners(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setPlanners([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  // 타임라인/노트/데이터에서 지금 선택해서 보고 있는 여행이 맨 앞에 오게 하고, 나머지는 최신순
  // — 날짜가 실제로 오늘을 포함하는지와는 무관하게, "지금 편집 중인 여행" 기준
  const sortedPlanners = [...planners].sort((a, b) => {
    const aSelected = a.plannerId === activePlannerId;
    const bSelected = b.plannerId === activePlannerId;
    if (aSelected !== bSelected) return aSelected ? -1 : 1;
    return b.startDate.localeCompare(a.startDate);
  });
  const completedCount = planners.filter((p) => p.endDate < todayStr).length;
  const hasMoreTrips = sortedPlanners.length > TRIP_CARDS_VISIBLE;

  const openTrip = async (plannerId?: number) => {
    if (plannerId != null) {
      await setActivePlannerIdImmediate(plannerId);
      router.push('/planner/timeline');
    } else {
      router.push('/planner/new');
    }
  };

  return (
    <AppShell activeRoute="/mypage" contentWidth={1343} contentHeight={954}>
      <View style={abs(0, 0, 1343, 954)}>
        <Text style={[abs(165, 98, 300, 40), styles.title]}>마이 페이지</Text>
        <Text style={[abs(165, 145, 500, 26), styles.subtitle]}>그동안의 내 기록을 확인해 보세요</Text>

        <AvatarPicker size={85} style={abs(165, 213)} />

        <Text style={[abs(325, 211, 200, 26), styles.userName]}>{user?.nickname ?? 'USER'}</Text>

        <Text style={[abs(325, 276, 40, 26), styles.statNumber]}>{planners.length}</Text>
        <Text style={[abs(325, 300, 70, 16), styles.statLabel]}>여행 계획</Text>
        <View style={[abs(400, 280, 1, 30), { backgroundColor: Colors.primaryMuted }]} />
        <Text style={[abs(415, 276, 40, 26), styles.statNumber]}>{completedCount}</Text>
        <Text style={[abs(415, 300, 70, 16), styles.statLabel]}>여행 완료</Text>

        <Pressable onPress={() => router.push('/settings')} style={abs(1127, 281, 32, 32)}>
          <IconGear size={32} color={Colors.primary} />
        </Pressable>

        <View style={[abs(165, 338, 1005, 1), { backgroundColor: Colors.primaryMuted }]} />

        <IconBriefcase size={22} color={Colors.primary} style={abs(165, 407, 22, 22)} />
        <Text style={[abs(200, 406, 300, 26), styles.sectionTitle]}>내 여행</Text>

        {sortedPlanners.length === 0 ? (
          <Pressable style={[abs(165, 450, 330, 120), styles.tripCard]} onPress={() => openTrip()}>
            <View style={[abs(0, 0, 113, 120), { backgroundColor: Colors.placeholder }]} />
            <Text style={[abs(132, 13, 160, 22), styles.tripTitle]} numberOfLines={1}>
              여행을 만들어보세요
            </Text>
          </Pressable>
        ) : (
          <>
            {/* 3개 넘으면 화면 밖으로 넘치는 대신 좌우 화살표로 넘겨보게 함 */}
            {hasMoreTrips && (
              <Pressable
                style={[abs(165 - 28, 450 + 48, 24, 24), styles.tripScrollArrow]}
                onPress={() => tripScrollRef.current?.scrollTo({ x: Math.max(0, tripScrollX - (TRIP_CARD_W + TRIP_CARD_GAP)), animated: true })}
              >
                <Text style={styles.tripScrollArrowText}>‹</Text>
              </Pressable>
            )}
            <ScrollView
              ref={tripScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              onScroll={(e) => setTripScrollX(e.nativeEvent.contentOffset.x)}
              scrollEventThrottle={16}
              style={abs(165, 450, TRIP_SCROLL_W, 120)}
              contentContainerStyle={{ gap: TRIP_CARD_GAP }}
            >
              {sortedPlanners.map((trip) => {
                const isSelected = trip.plannerId === activePlannerId;
                return (
                  <Pressable
                    key={trip.plannerId}
                    style={[{ width: TRIP_CARD_W, height: 120 }, styles.tripCard]}
                    onPress={() => openTrip(trip.plannerId)}
                  >
                    {/* 여행지 사진을 저장하는 기능이 아직 없어서 실제 사진 대신 회색 플레이스홀더 */}
                    <View style={[abs(0, 0, 113, 120), { backgroundColor: Colors.placeholder }]} />
                    {isSelected && (
                      <View style={[abs(132, -1, 60, 18), styles.ongoingBadge]}>
                        <Text style={styles.ongoingBadgeText}>보는 중</Text>
                      </View>
                    )}
                    <Text style={[abs(132, 15, 130, 22), styles.tripTitle]} numberOfLines={1}>
                      {trip.title}
                    </Text>
                    <Pressable
                      style={abs(266, 10, 24, 24)}
                      onPress={(e) => {
                        e.stopPropagation();
                        setMenuOpenId((v) => (v === trip.plannerId ? null : trip.plannerId));
                      }}
                    >
                      <IconMoreHorizontal size={20} color={Colors.primaryMuted} />
                    </Pressable>
                    {menuOpenId === trip.plannerId && (
                      <View style={[abs(206, 34, 84, 66), styles.tripMenu]}>
                        <Pressable
                          style={styles.tripMenuRow}
                          onPress={async (e) => {
                            e.stopPropagation();
                            await setActivePlannerIdImmediate(trip.plannerId);
                            router.push('/planner/timeline');
                          }}
                        >
                          <Text style={styles.tripMenuText}>일정 보기</Text>
                        </Pressable>
                        <Pressable
                          style={styles.tripMenuRow}
                          onPress={async (e) => {
                            e.stopPropagation();
                            await setActivePlannerIdImmediate(trip.plannerId);
                            router.push('/map');
                          }}
                        >
                          <Text style={styles.tripMenuText}>지도 보기</Text>
                        </Pressable>
                      </View>
                    )}
                    <Text style={[abs(132, 39, 160, 18), styles.tripDate]}>
                      {dot(trip.startDate)}-{dot(trip.endDate).slice(5)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            {hasMoreTrips && (
              <Pressable
                style={[abs(165 + TRIP_SCROLL_W + 4, 450 + 48, 24, 24), styles.tripScrollArrow]}
                onPress={() => tripScrollRef.current?.scrollTo({ x: tripScrollX + (TRIP_CARD_W + TRIP_CARD_GAP), animated: true })}
              >
                <Text style={styles.tripScrollArrowText}>›</Text>
              </Pressable>
            )}
          </>
        )}

        <IconFileText size={22} color={Colors.primary} style={abs(165, 619, 22, 22)} />
        <Text style={[abs(200, 618, 300, 26), styles.sectionTitle]}>여행 가이드북</Text>

        <GuideCard
          image={require('../../assets/images/mypage/guide-bus.jpeg')}
          label="버스·기차 이용 수칙"
          style={abs(178, 671, 169, 207)}
        />
        <GuideCard
          image={require('../../assets/images/mypage/guide-checklist.png')}
          label="여행 체크리스트"
          style={abs(384, 662, 183, 216)}
        />
      </View>
    </AppShell>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.logo,
    fontSize: 28,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 18,
    color: Colors.textBody,
  },
  userName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: Colors.primary,
  },
  userBio: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: MUTED_GRAY,
  },
  statNumber: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    color: Colors.primary,
  },
  statLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: MUTED_GRAY,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: Colors.primary,
    textDecorationLine: 'underline' as const,
  },
  tripCard: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    overflow: 'hidden' as const,
    boxShadow: '0px 4px 12px rgba(0, 31, 97, 0.12)',
  },
  tripMenu: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 4px 12px rgba(0, 31, 97, 0.15)',
    overflow: 'hidden' as const,
    zIndex: 10,
  },
  tripMenuRow: {
    flex: 1,
    justifyContent: 'center' as const,
    paddingHorizontal: 12,
  },
  tripMenuText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
  },
  tripTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    color: Colors.primary,
  },
  tripDate: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: MUTED_GRAY,
  },
  tripScrollArrow: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    backgroundColor: Colors.white,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    boxShadow: '0px 2px 8px rgba(0, 31, 97, 0.12)',
  },
  tripScrollArrowText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  ongoingBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 6,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  ongoingBadgeText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.white,
  },
};
