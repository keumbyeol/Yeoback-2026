import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { TemplateCard } from '@/components/trip/TemplateCard';
import { Colors, FontFamily } from '@/constants/theme';
import { copyPlanner, getSharedPlanners, type Planner } from '@/lib/api/planner';
import { setActivePlannerIdImmediate } from '@/lib/planner/activePlanner';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const CARD_LEFTS = [163, 375, 588, 800, 1013];
const ROW_TOPS = [352, 580];

/** "2026-09-01" ~ "2026-09-03" -> "2박 3일" (같은 날이면 "당일치기") */
function toDuration(startDate: string, endDate: string) {
  const nights = Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000);
  return nights <= 0 ? '당일치기' : `${nights}박 ${nights + 1}일`;
}

export default function TripTemplateScreen() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [templates, setTemplates] = useState<Planner[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getSharedPlanners();
        if (!cancelled) setTemplates(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setTemplates([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    const q = keyword.trim();
    return q === ''
      ? templates
      : templates.filter((t) => t.title.includes(q) || t.ownerNickname.includes(q));
  }, [templates, keyword]);

  const copyTemplate = async (planner: Planner) => {
    try {
      const copied = await copyPlanner(planner.plannerId);
      await setActivePlannerIdImmediate(copied.plannerId);
      router.push('/planner/timeline');
    } catch (e) {
      // 조용히 실패
    }
  };

  return (
    <AppShell activeRoute="/trip-template" contentWidth={1343} contentHeight={954}>
      <View style={[abs(0, 0, 1343, 954), { pointerEvents: 'box-none' } as const]}>
        <Text style={[abs(168, 96), styles.pageTitle]}>여행 도안</Text>
        <Text style={[abs(168, 146, 400, 24), styles.pageSubtitle]}>다른 사람들의 여행 기록을 참고해보세요</Text>

        <View style={[abs(800, 237, 328, 34), styles.searchBox]}>
          <TextInput
            value={keyword}
            onChangeText={setKeyword}
            placeholder="제목으로 여행을 검색해 보세요"
            placeholderTextColor={Colors.primaryMuted}
            style={styles.searchInput}
          />
          <Pressable
            onPress={() => router.push('/trip-template/filter')}
            style={styles.filterButton}
            hitSlop={8}
          >
            <View style={[styles.filterLine, { width: 18 }]} />
            <View style={[styles.filterLine, { width: 12 }]} />
            <View style={[styles.filterLine, { width: 18 }]} />
          </Pressable>
        </View>
        <Pressable style={[abs(1163, 237, 65, 34), styles.searchButton]}>
          <Text style={styles.searchButtonLabel}>검색</Text>
        </Pressable>

        {visible.length === 0 ? (
          <Text style={[abs(168, 352, 400, 24), styles.pageSubtitle]}>
            {templates.length === 0 ? '아직 공유된 여행 도안이 없어요' : '검색 결과가 없어요'}
          </Text>
        ) : (
          visible.map((tpl, index) => (
            <TemplateCard
              key={tpl.plannerId}
              left={CARD_LEFTS[index % 5]}
              top={ROW_TOPS[Math.floor(index / 5)]}
              title={tpl.title}
              location={`${tpl.ownerNickname}님`}
              duration={toDuration(tpl.startDate, tpl.endDate)}
              onEditPress={() => copyTemplate(tpl)}
            />
          ))
        )}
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
  searchInput: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
    outlineStyle: 'none' as any,
  },
  searchBox: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 8,
    justifyContent: 'center' as const,
    paddingHorizontal: 18,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  filterButton: {
    position: 'absolute' as const,
    right: 16,
    top: 8,
    height: 18,
    width: 20,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-end' as const,
  },
  filterLine: {
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.primary,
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
};
