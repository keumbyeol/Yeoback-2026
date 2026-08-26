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

// 트립 카드 내부(사진/뱃지/제목/케밥메뉴/날짜)는 카드 자체가 항상 고정 크기(TRIP_CARD_W x 120)라
// 그 안에서의 abs() 좌표는 flex 전환과 무관하게 그대로 둬도 됨 — 카드를 페이지에 배치하는
// 바깥쪽 레이아웃만 flex로 바꿈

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
    <AppShell activeRoute="/mypage" flexContent>
      <ScrollView style={styles.fill} contentContainerStyle={styles.scrollContent}>
        <View style={styles.page}>
          <View style={styles.headerBlock}>
            <Text style={styles.title}>마이 페이지</Text>
            <Text style={styles.subtitle}>그동안의 내 기록을 확인해 보세요</Text>
          </View>

          <View style={styles.profileRow}>
            <View style={styles.profileLeft}>
              <AvatarPicker size={85} />

              <View style={styles.userInfoCol}>
                <Text style={styles.userName}>{user?.nickname ?? 'USER'}</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statGroup}>
                    <Text style={styles.statNumber}>{planners.length}</Text>
                    <Text style={styles.statLabel}>여행 계획</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statGroup}>
                    <Text style={styles.statNumber}>{completedCount}</Text>
                    <Text style={styles.statLabel}>여행 완료</Text>
                  </View>
                </View>
              </View>
            </View>

            <Pressable onPress={() => router.push('/settings')}>
              <IconGear size={32} color={Colors.primary} />
            </Pressable>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <IconBriefcase size={22} color={Colors.primary} />
              <Text style={styles.sectionTitle}>내 여행</Text>
            </View>

            {sortedPlanners.length === 0 ? (
              <Pressable style={[styles.tripCard, { width: 330, height: 120 }]} onPress={() => openTrip()}>
                <View style={[abs(0, 0, 113, 120), { backgroundColor: Colors.placeholder }]} />
                <Text style={[abs(132, 13, 160, 22), styles.tripTitle]} numberOfLines={1}>
                  여행을 만들어보세요
                </Text>
              </Pressable>
            ) : (
              <View style={styles.tripsRow}>
                {/* 3개 넘으면 화면 밖으로 넘치는 대신 좌우 화살표로 넘겨보게 함 */}
                {hasMoreTrips && (
                  <Pressable
                    style={styles.tripScrollArrow}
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
                  style={{ width: TRIP_SCROLL_W }}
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
                    style={styles.tripScrollArrow}
                    onPress={() => tripScrollRef.current?.scrollTo({ x: tripScrollX + (TRIP_CARD_W + TRIP_CARD_GAP), animated: true })}
                  >
                    <Text style={styles.tripScrollArrowText}>›</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <IconFileText size={22} color={Colors.primary} />
              <Text style={styles.sectionTitle}>여행 가이드북</Text>
            </View>

            <View style={styles.guideRow}>
              <GuideCard
                image={require('../../assets/images/mypage/guide-bus.jpeg')}
                label="버스·기차 이용 수칙"
                style={{ width: 169, height: 207 }}
              />
              <GuideCard
                image={require('../../assets/images/mypage/guide-checklist.png')}
                label="여행 체크리스트"
                style={{ width: 183, height: 216 }}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </AppShell>
  );
}

const styles = {
  fill: {
    flex: 1,
  },
  scrollContent: {
    minHeight: '100%' as const,
  },
  page: {
    padding: 32,
    gap: 24,
  },
  headerBlock: {
    gap: 8,
  },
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
  profileRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  profileLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 40,
  },
  userInfoCol: {
    gap: 16,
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
  statsRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 15,
  },
  statGroup: {
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.primaryMuted,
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
  divider: {
    height: 1,
    backgroundColor: Colors.primaryMuted,
  },
  section: {
    gap: 17,
  },
  sectionHeaderRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 13,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: Colors.primary,
    textDecorationLine: 'underline' as const,
  },
  tripsRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 4,
  },
  guideRow: {
    flexDirection: 'row' as const,
    gap: 32,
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
    width: 24,
    height: 24,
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
