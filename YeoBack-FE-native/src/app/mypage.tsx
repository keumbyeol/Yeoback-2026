import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { AvatarPicker } from '@/components/common/AvatarPicker';
import { IconBriefcase, IconFileText, IconGear, IconMoreHorizontal } from '@/components/common/Icons';
import { GuideCard } from '@/components/mypage/GuideCard';
import { Colors, FontFamily } from '@/constants/theme';
import { getMyPlanners, type Planner } from '@/lib/api/planner';
import { setActivePlannerIdImmediate } from '@/lib/planner/activePlanner';
import { useAuth } from '@/lib/auth/AuthContext';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const MUTED_GRAY = '#9C9C9C';

/** "2026-07-11" -> "2026.07.11" */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

export default function MyPageScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tripMenuOpen, setTripMenuOpen] = useState(false);
  const [planners, setPlanners] = useState<Planner[]>([]);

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
  const ongoingTrip =
    planners.find((p) => p.startDate <= todayStr && todayStr <= p.endDate) ??
    [...planners].sort((a, b) => b.startDate.localeCompare(a.startDate))[0] ??
    null;
  const completedCount = planners.filter((p) => p.endDate < todayStr).length;

  const openTrip = async () => {
    if (ongoingTrip) {
      await setActivePlannerIdImmediate(ongoingTrip.plannerId);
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
        <Text style={[abs(200, 406, 300, 26), styles.sectionTitle]}>현재 진행 중인 여행</Text>

        <Pressable style={[abs(165, 450, 330, 120), styles.tripCard]} onPress={openTrip}>
          {/* 여행지 사진을 저장하는 기능이 아직 없어서 실제 사진 대신 회색 플레이스홀더 */}
          <View style={[abs(0, 0, 113, 120), { backgroundColor: Colors.placeholder }]} />
          <Text style={[abs(132, 13, 160, 22), styles.tripTitle]} numberOfLines={1}>
            {ongoingTrip ? ongoingTrip.title : '여행을 만들어보세요'}
          </Text>
          {ongoingTrip && (
            <Pressable
              style={abs(300, 10, 24, 24)}
              onPress={(e) => {
                e.stopPropagation();
                setTripMenuOpen((v) => !v);
              }}
            >
              <IconMoreHorizontal size={20} color={Colors.primaryMuted} />
            </Pressable>
          )}
          {tripMenuOpen && ongoingTrip && (
            <View style={[abs(240, 34, 84, 66), styles.tripMenu]}>
              <Pressable
                style={styles.tripMenuRow}
                onPress={async (e) => {
                  e.stopPropagation();
                  await setActivePlannerIdImmediate(ongoingTrip.plannerId);
                  router.push('/planner/timeline');
                }}
              >
                <Text style={styles.tripMenuText}>일정 보기</Text>
              </Pressable>
              <Pressable
                style={styles.tripMenuRow}
                onPress={async (e) => {
                  e.stopPropagation();
                  await setActivePlannerIdImmediate(ongoingTrip.plannerId);
                  router.push('/map');
                }}
              >
                <Text style={styles.tripMenuText}>지도 보기</Text>
              </Pressable>
            </View>
          )}
          {ongoingTrip && (
            <Text style={[abs(132, 37, 200, 18), styles.tripDate]}>
              {dot(ongoingTrip.startDate)}-{dot(ongoingTrip.endDate).slice(5)}
            </Text>
          )}
        </Pressable>

        <IconFileText size={22} color={Colors.primary} style={abs(165, 619, 22, 22)} />
        <Text style={[abs(200, 618, 300, 26), styles.sectionTitle]}>여행 가이드북</Text>

        <GuideCard
          image={require('../../assets/images/mypage/guide-flight.png')}
          label="비행기 이용 수칙"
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
};
