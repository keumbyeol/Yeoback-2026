import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { copyPlanner, getSharedPlanners, type Planner } from '@/api/planner';
import { AppShell } from '@/common/components/layout/AppShell';
import { Colors, FontFamily } from '@/constants/theme';
import { TemplateCard } from '@/features/global/trips/components/TemplateCard';
import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

function toDuration(startDate: string, endDate: string): string {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '일정 미정';
  const nights = Math.round((end - start) / 86400000);
  return nights <= 0 ? '당일치기' : `${nights}박 ${nights + 1}일`;
}

export default function SharedTripScreen() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [sharedTrips, setSharedTrips] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [copyingId, setCopyingId] = useState<number | string | null>(null);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadSharedTrips() {
      try {
        const result = await getSharedPlanners();
        if (!cancelled) setSharedTrips(Array.isArray(result) ? result : []);
      } catch {
        if (!cancelled) setLoadError('공유 여행 목록을 불러오지 못했어요.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadSharedTrips();
    return () => { cancelled = true; };
  }, []);

  const visibleTrips = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase();
    if (!query) return sharedTrips;
    return sharedTrips.filter((trip) =>
      `${trip.title ?? ''} ${trip.ownerNickname ?? ''}`.toLocaleLowerCase().includes(query),
    );
  }, [keyword, sharedTrips]);

  const handleImport = async (trip: Planner) => {
    if (copyingId !== null) return;
    setCopyingId(trip.plannerId);
    setCopyError('');
    try {
      const copied = await copyPlanner(trip.plannerId);
      await setActivePlannerIdImmediate(copied.plannerId);
      router.push('/planner/schedule/timeline');
    } catch {
      setCopyError('여행을 가져오지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setCopyingId(null);
    }
  };

  return (
    <AppShell activeRoute="/global/trips/shared" mode="global" flexContent>
      <View style={styles.page}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.pageTitle}>공유 여행</Text>
            <Text style={styles.pageSubtitle}>다른 사람이 공유한 여행을 내 플래너로 가져와 보세요.</Text>
          </View>
          <View style={styles.searchRow}>
            <TextInput
              value={keyword}
              onChangeText={setKeyword}
              placeholder="여행 제목이나 작성자로 검색"
              placeholderTextColor={Colors.primaryMuted}
              style={styles.searchInput}
            />
            <Pressable style={styles.searchButton} onPress={() => setKeyword(keyword.trim())}>
              <Text style={styles.searchButtonLabel}>검색</Text>
            </Pressable>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : loadError ? (
          <Text style={styles.statusText}>{loadError}</Text>
        ) : visibleTrips.length === 0 ? (
          <Text style={styles.statusText}>
            {sharedTrips.length === 0
              ? '아직 공유된 여행이 없어요.'
              : '검색 결과가 없어요.'}
          </Text>
        ) : (
          <View style={styles.grid}>
            {visibleTrips.map((trip) => (
              <TemplateCard
                key={trip.plannerId}
                title={trip.title}
                location={`${trip.ownerNickname}님`}
                duration={toDuration(trip.startDate, trip.endDate)}
                onEditPress={() => { void handleImport(trip); }}
              />
            ))}
          </View>
        )}

        {copyingId !== null && <Text style={styles.statusText}>여행을 가져오는 중이에요...</Text>}
        {!!copyError && <Text style={styles.errorText}>{copyError}</Text>}
      </View>
    </AppShell>
  );
}

const styles = {
  page: { flex: 1, padding: 32, gap: 40 },
  headerRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-end' as const,
    gap: 20,
  },
  pageTitle: { fontFamily: FontFamily.logo, fontSize: 34, color: Colors.primary },
  pageSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.textBody,
    marginTop: 8,
  },
  searchRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  searchInput: {
    width: 328,
    height: 34,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 18,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
  },
  searchButton: {
    width: 65,
    height: 34,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  searchButtonLabel: { fontFamily: FontFamily.medium, fontSize: 16, color: Colors.white },
  grid: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 40, rowGap: 55 },
  statusText: { fontFamily: FontFamily.regular, fontSize: 16, color: Colors.textBody },
  errorText: { fontFamily: FontFamily.regular, fontSize: 15, color: '#B42318' },
};
