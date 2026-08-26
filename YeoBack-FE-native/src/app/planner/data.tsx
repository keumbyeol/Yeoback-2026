import { usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { PlannerViewToggle } from '@/components/planner/PlannerViewToggle';
import { TripSwitcher } from '@/components/planner/TripSwitcher';
import { CardWalletIcon, PlusCircleIcon } from '@/components/planner/icons';
import { Colors, FontFamily } from '@/constants/theme';
import {
  addExpense,
  getMyPlanners,
  getPlanner,
  updateExpense,
  type ExpenseCategory,
  type Planner,
  type PlannerWithDetails,
} from '@/lib/api/planner';
import { setActivePlannerIdImmediate, useActivePlannerId } from '@/lib/planner/activePlanner';

/** "2026-07-11" -> "2026.07.11" — 날짜가 아직 안 정해진(null) 플래너도 있어서 방어적으로 처리 */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

// 칼럼 폭은 고정 픽셀 대신 원래 비율에 맞춘 flex 비중으로 — 표 전체 폭이 화면에 맞게 늘어남
const COLS = [
  { key: 'date', label: '날짜', flex: 1.6 },
  { key: 'time', label: '시간', flex: 1.2 },
  { key: 'place', label: '장소', flex: 1.6 },
  { key: 'amount', label: '금액', flex: 1.6 },
  { key: 'category', label: '카테고리', flex: 1 },
  { key: 'memo', label: '메모', flex: 1.9 },
];

const CATEGORIES: ExpenseCategory[] = ['숙소', '식비', '교통', '관광', '기타'];

type DataRow = {
  idx: string;
  expenseId: number;
  date?: string;
  time?: string;
  place: string;
  amount: string;
  category: ExpenseCategory;
  memo: string;
};

function toRow(e: PlannerWithDetails['expenses'][number], i: number): DataRow {
  return {
    idx: String(i + 1),
    expenseId: e.expenseId,
    date: e.date ?? undefined,
    time: e.time ?? undefined,
    place: e.place ?? '',
    amount: e.amount != null ? String(e.amount) : '',
    category: e.category ?? '기타',
    memo: e.memo ?? '',
  };
}

export default function DataScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const [plannerId, , plannerIdReady] = useActivePlannerId();
  const [planner, setPlanner] = useState<PlannerWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [rows, setRows] = useState<DataRow[]>([]);
  const [myPlanners, setMyPlanners] = useState<Planner[]>([]);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  // 선택된 여행이 아예 없으면 "여행 추가하기" 모달을 바로 띄움. /planner/new 흐름(AI 생성 로딩
  // 포함)이 이미 이 화면 위에 떠 있는 동안엔 다시 밀어넣지 않음 — timeline.tsx와 동일한 이유
  useEffect(() => {
    if (plannerIdReady && !plannerId && pathname === '/planner/data') {
      router.push('/planner/new');
    }
  }, [plannerIdReady, plannerId, pathname, router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyPlanners();
        if (!cancelled) setMyPlanners(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setMyPlanners([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const switchTrip = async (id: number) => {
    setSwitcherOpen(false);
    await setActivePlannerIdImmediate(id);
    router.replace('/planner/data');
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!plannerId) {
        setPlanner(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await getPlanner(plannerId);
        if (!cancelled) {
          setPlanner(data);
          setRows((data.expenses ?? []).map(toRow));
          setLoadError('');
        }
      } catch (e) {
        if (!cancelled) setLoadError('여행 정보를 불러오지 못했어요.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [plannerId]);

  const updateCell = (idx: string, field: 'date' | 'time' | 'place' | 'amount' | 'memo', value: string) => {
    setRows((prev) => prev.map((r) => (r.idx === idx ? { ...r, [field]: value } : r)));
  };

  // 데이터 표는 항목당 필드가 여러 개라 매 타이핑마다 저장하지 않고, 칸에서 포커스가 빠질 때 저장
  const persistRow = async (idx: string) => {
    const row = rows.find((r) => r.idx === idx);
    if (!row) return;
    try {
      await updateExpense(row.expenseId, {
        date: row.date || undefined,
        time: row.time || undefined,
        place: row.place || undefined,
        amount: row.amount.trim() ? Number(row.amount.replace(/[^0-9.-]/g, '')) || undefined : undefined,
        category: row.category,
        memo: row.memo || undefined,
        itemOrder: Number(row.idx),
      });
    } catch (e) {
      // 조용히 실패 — 다음 blur에서 다시 시도 가능
    }
  };

  // 카테고리 칸은 탭할 때마다 다음 항목으로 순환 (숙소→식비→교통→관광→기타→...)
  const cycleCategory = async (row: DataRow) => {
    const nextCategory = CATEGORIES[(CATEGORIES.indexOf(row.category) + 1) % CATEGORIES.length];
    setRows((prev) => prev.map((r) => (r.idx === row.idx ? { ...r, category: nextCategory } : r)));
    try {
      await updateExpense(row.expenseId, {
        date: row.date || undefined,
        time: row.time || undefined,
        place: row.place || undefined,
        amount: row.amount.trim() ? Number(row.amount.replace(/[^0-9.-]/g, '')) || undefined : undefined,
        category: nextCategory,
        memo: row.memo || undefined,
        itemOrder: Number(row.idx),
      });
    } catch (e) {
      // 조용히 실패
    }
  };

  const addRow = async () => {
    if (!plannerId) return;
    try {
      const created = await addExpense(plannerId, { itemOrder: rows.length + 1 });
      setRows((prev) => [...prev, toRow(created, prev.length)]);
    } catch (e) {
      // 조용히 실패
    }
  };

  const totalSpent = rows.reduce((sum, r) => sum + (Number(r.amount.replace(/[^0-9.-]/g, '')) || 0), 0);
  const totalBudget = planner?.totalBudget ?? null;
  const spentRatio = totalBudget ? Math.min(1, totalSpent / totalBudget) : 0;

  if (!plannerId) {
    // "여행 추가하기" 모달로 자동 이동 중 — 그동안은 빈 화면만
    return <AppShell activeRoute="/planner/data" flexContent>{null}</AppShell>;
  }

  if (loading) {
    return (
      <AppShell activeRoute="/planner/data" flexContent>
        <Text style={styles.emptyLabel}>불러오는 중...</Text>
      </AppShell>
    );
  }

  if (loadError || !planner) {
    return (
      <AppShell activeRoute="/planner/data" flexContent>
        <Text style={styles.emptyLabel}>{loadError || '여행 정보를 찾을 수 없어요.'}</Text>
      </AppShell>
    );
  }

  return (
    <AppShell activeRoute="/planner/data" flexContent>
      <View style={styles.page}>
        <View style={styles.headerBlock}>
          <Text style={styles.tripTitle} numberOfLines={1}>
            {planner.title}
          </Text>
          <Text style={styles.tripDate}>
            {dot(planner.startDate)} - {dot(planner.endDate)}
          </Text>
        </View>

        <View style={styles.toolbarRow}>
          {/* 예전엔 router.back()으로 눌러서 노트/데이터 사이를 오가던 버튼 — 타임라인처럼
              지금 여행 목록 + "새 여행 만들기"가 뜨는 스위처를 열도록 바꿈 */}
          <View style={styles.switcherWrap}>
            <Pressable onPress={() => setSwitcherOpen((v) => !v)}>
              <PlusCircleIcon size={32} />
            </Pressable>
            <TripSwitcher
              open={switcherOpen}
              onToggle={() => setSwitcherOpen((v) => !v)}
              planners={myPlanners}
              onSelect={switchTrip}
              onCreateNew={() => router.push('/planner/new')}
              style={styles.switcherAnchor}
              hideTrigger
            />
          </View>
          <PlannerViewToggle />
        </View>

        {/* Table */}
        <View style={styles.table}>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabelIdx} />
            {COLS.map((col) => (
              <Text key={col.key} style={[styles.headerLabel, { flex: col.flex }]}>
                {col.label}
              </Text>
            ))}
            <View style={styles.addColSpacer} />
          </View>

          {rows.map((row) => (
            <View key={row.idx} style={styles.dataRow}>
              <Text style={styles.cellIndex}>{row.idx}</Text>
              <TextInput
                value={row.date ?? ''}
                onChangeText={(v) => updateCell(row.idx, 'date', v)}
                onBlur={() => persistRow(row.idx)}
                placeholder="날짜"
                placeholderTextColor={Colors.primaryMuted}
                autoComplete="off"
                style={[styles.cellInput, { flex: 1.6 }]}
              />
              <TextInput
                value={row.time ?? ''}
                onChangeText={(v) => updateCell(row.idx, 'time', v)}
                onBlur={() => persistRow(row.idx)}
                placeholder="시간"
                placeholderTextColor={Colors.primaryMuted}
                autoComplete="off"
                style={[styles.cellInput, { flex: 1.2 }]}
              />
              <TextInput
                value={row.place}
                onChangeText={(v) => updateCell(row.idx, 'place', v)}
                onBlur={() => persistRow(row.idx)}
                placeholder="장소"
                placeholderTextColor={Colors.primaryMuted}
                autoComplete="off"
                style={[styles.cellInput, { flex: 1.6 }]}
              />
              <TextInput
                value={row.amount}
                onChangeText={(v) => updateCell(row.idx, 'amount', v)}
                onBlur={() => persistRow(row.idx)}
                placeholder="금액"
                placeholderTextColor={Colors.primaryMuted}
                autoComplete="off"
                style={[styles.cellInput, { flex: 1.6 }]}
              />
              <View style={{ flex: 1, alignItems: 'center' as const }}>
                <Pressable style={styles.categoryChip} onPress={() => cycleCategory(row)}>
                  <Text style={styles.categoryChipText}>{row.category}</Text>
                </Pressable>
              </View>
              <TextInput
                value={row.memo}
                onChangeText={(v) => updateCell(row.idx, 'memo', v)}
                onBlur={() => persistRow(row.idx)}
                placeholder="메모"
                placeholderTextColor={Colors.primaryMuted}
                autoComplete="off"
                style={[styles.cellInput, { flex: 1.9 }]}
              />
              <View style={styles.addColSpacer} />
            </View>
          ))}

          <Pressable style={styles.addRow} onPress={addRow}>
            <Text style={styles.plus}>+</Text>
          </Pressable>
        </View>

        {/* Budget summary box — 총 여행 예산은 아직 입력 화면이 없어서 설정 전엔 비어 보일 수 있음 */}
        <View style={styles.budgetBox}>
          <CardWalletIcon size={36} />
          <View style={styles.budgetLeft}>
            <Text style={styles.budgetTitle}>
              총 여행 예산 : {totalBudget != null ? `₩ ${totalBudget.toLocaleString()}` : '미설정'}
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.round(spentRatio * 100)}%` }]} />
              <Text style={styles.progressLabel}>{Math.round(spentRatio * 100)}%</Text>
            </View>
            <Text style={styles.balanceText}>
              잔액 : {totalBudget != null ? `₩ ${(totalBudget - totalSpent).toLocaleString()}` : '-'}
            </Text>
          </View>
          <Text style={styles.budgetTitle}>지출 합계 : ₩ {totalSpent.toLocaleString()}</Text>
        </View>
      </View>
    </AppShell>
  );
}

const styles = {
  page: {
    flex: 1,
    padding: 32,
    gap: 20,
  },
  headerBlock: {
    gap: 8,
  },
  tripTitle: {
    fontFamily: FontFamily.logo,
    fontSize: 30,
    color: Colors.primary,
  },
  tripDate: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.primary,
  },
  toolbarRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 16,
  },
  switcherWrap: {
    position: 'relative' as const,
  },
  switcherAnchor: {
    position: 'absolute' as const,
    top: 32,
    left: 0,
    width: 0,
    height: 0,
  },
  table: {
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    borderRadius: 8,
    overflow: 'hidden' as const,
  },
  headerRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    height: 30,
    paddingHorizontal: 16,
    gap: 12,
    backgroundColor: '#EAF2FF',
  },
  headerLabelIdx: {
    width: 30,
  },
  headerLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  addColSpacer: {
    width: 40,
  },
  dataRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    height: 51,
    paddingHorizontal: 16,
    gap: 12,
    borderTopWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  addRow: {
    height: 42,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderTopWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  plus: {
    fontFamily: FontFamily.light,
    fontSize: 18,
    color: Colors.primaryMuted,
    textAlign: 'center' as const,
  },
  cellIndex: {
    width: 30,
    fontFamily: FontFamily.light,
    fontSize: 14,
    color: Colors.primaryMuted,
    textAlign: 'center' as const,
  },
  cellInput: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    padding: 0,
    outlineStyle: 'none' as any,
  },
  categoryChip: {
    height: 26,
    paddingHorizontal: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  categoryChipText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.primary,
  },
  emptyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
    padding: 32,
  },
  budgetBox: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 20,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  budgetLeft: {
    flex: 1,
    gap: 8,
  },
  budgetTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E1E9F5',
    overflow: 'hidden' as const,
    justifyContent: 'center' as const,
  },
  progressFill: {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  progressLabel: {
    position: 'absolute' as const,
    alignSelf: 'center' as const,
    fontFamily: FontFamily.medium,
    fontSize: 9,
    color: Colors.white,
  },
  balanceText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
};
