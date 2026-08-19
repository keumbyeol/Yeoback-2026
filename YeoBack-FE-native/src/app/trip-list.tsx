import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useRouter } from 'expo-router';

import { AppShell } from '@/components/common/AppShell';
import { TripCard } from '@/components/trip/TripCard';
import { Colors, FontFamily } from '@/constants/theme';
import { deletePlanner, getMyPlanners, type Planner } from '@/lib/api/planner';
import { setActivePlannerIdImmediate } from '@/lib/planner/activePlanner';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/** "2026-07-11" -> "2026.07.11" */
const formatDate = (iso: string) => iso.replaceAll('-', '.');

const toCard = (p: Planner) => ({
  title: p.title,
  dateRange: `${formatDate(p.startDate)} - ${formatDate(p.endDate).slice(5)}`,
  description: p.shared ? '함께하는 여행' : '',
});

export default function TripListScreen() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const openPlanner = async (plannerId: number) => {
    await setActivePlannerIdImmediate(plannerId);
    router.push('/planner/timeline');
  };

  const removePlanner = async (plannerId: number) => {
    setMenuOpenId(null);
    setDeletingId(plannerId);
    try {
      await deletePlanner(plannerId);
      setPlanners((prev) => prev.filter((p) => p.plannerId !== plannerId));
    } catch (e) {
      console.error('여행 삭제 실패:', e);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await getMyPlanners();
        setPlanners(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('여행 기록 조회 실패:', e);
        setPlanners([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const byYear = useMemo(() => {
    const q = keyword.trim();
    const filtered = planners.filter((p) => p.title.includes(q));
    const groups = new Map<string, Planner[]>();
    for (const p of filtered) {
      const year = p.startDate.slice(0, 4);
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year)!.push(p);
    }
    return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [planners, keyword]);

  const hasAny = byYear.length > 0;

  return (
    <AppShell activeRoute="/trip-list" contentWidth={1343} contentHeight={954}>
      <View style={[abs(0, 0, 1343, 954), { pointerEvents: 'box-none' } as const]}>
        {menuOpenId !== null && (
          <Pressable style={abs(0, 0, 1343, 954)} onPress={() => setMenuOpenId(null)} />
        )}
        <Text style={[abs(168, 96), styles.pageTitle]}>여행 기록</Text>
        <Text style={[abs(168, 146, 400, 24), styles.pageSubtitle]}>지금까지의 여행을 모아보세요</Text>

        <View style={[abs(800, 237, 350, 34), styles.searchBox]}>
          <TextInput
            value={keyword}
            onChangeText={setKeyword}
            placeholder="제목으로 여행을 검색해 보세요"
            placeholderTextColor={Colors.primaryMuted}
            style={styles.searchInput}
          />
        </View>
        <Pressable style={[abs(1163, 237, 65, 34), styles.searchButton]}>
          <Text style={styles.searchButtonLabel}>검색</Text>
        </Pressable>

        <View style={[abs(110, 325, 270, 255), styles.statsBox]}>
          <Text style={styles.statsTitle}>현재까지의 기록</Text>
          <View style={styles.statsDivider} />
          <View style={styles.statsRow}>
            <Text style={styles.statsLabel}>Trips</Text>
            <Text style={styles.statsValue}>{planners.length}</Text>
          </View>
        </View>

        {loading && <Text style={[abs(442, 313, 400, 24), styles.pageSubtitle]}>불러오는 중...</Text>}
        {!loading && !hasAny && (
          <Text style={[abs(442, 313, 400, 24), styles.pageSubtitle]}>
            {keyword ? '검색 결과가 없어요' : '아직 등록된 여행이 없어요'}
          </Text>
        )}

        {(() => {
          let y = 313;
          return byYear.map(([year, items], groupIndex) => {
            const groupTop = y;
            y += 32 + items.length * 143 + 20;
            return (
              <View key={year}>
                <Text style={[abs(442, groupTop), styles.yearLabel]}>{year}</Text>
                {groupIndex === 0 && <Text style={[abs(1128, groupTop), styles.sortLabel]}>최신 순 ▼</Text>}
                {items.map((p, i) => (
                  <TripCard
                    key={p.plannerId}
                    left={442}
                    top={groupTop + 32 + i * 143}
                    {...toCard(p)}
                    onPress={() => openPlanner(p.plannerId)}
                    onMenuPress={() => setMenuOpenId((cur) => (cur === p.plannerId ? null : p.plannerId))}
                    menuContent={
                      menuOpenId === p.plannerId ? (
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation?.();
                            removePlanner(p.plannerId);
                          }}
                          disabled={deletingId === p.plannerId}
                          style={{ paddingVertical: 10, paddingHorizontal: 16 }}
                        >
                          <Text style={styles.deleteMenuText}>
                            {deletingId === p.plannerId ? '삭제 중...' : '삭제'}
                          </Text>
                        </Pressable>
                      ) : undefined
                    }
                  />
                ))}
              </View>
            );
          });
        })()}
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
  searchBox: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    justifyContent: 'center' as const,
    paddingHorizontal: 18,
  },
  searchInput: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
    outlineStyle: 'none' as any,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  searchButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  searchButtonLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    color: Colors.white,
  },
  statsBox: {
    borderWidth: 1.5,
    borderColor: Colors.primaryMuted,
    borderStyle: 'dashed' as const,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  statsTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 18,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  statsDivider: {
    borderBottomWidth: 1,
    borderStyle: 'dashed' as const,
    borderColor: Colors.primaryMuted,
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'baseline' as const,
    paddingHorizontal: 6,
  },
  statsLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 22,
    color: Colors.primary,
  },
  statsValue: {
    fontFamily: FontFamily.bold,
    fontSize: 40,
    color: Colors.primary,
  },
  yearLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 26,
    color: Colors.primary,
  },
  sortLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primary,
  },
  deleteMenuText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#C0392B',
  },
};
