import { usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { PlannerViewToggle } from '@/components/planner/PlannerViewToggle';
import { TripSwitcher } from '@/components/planner/TripSwitcher';
import { ArrowCircleIcon, CardWalletIcon } from '@/components/planner/icons';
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

const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/** "2026-07-11" -> "2026.07.11" — 날짜가 아직 안 정해진(null) 플래너도 있어서 방어적으로 처리 */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

// 원래 있던 idx/date/time/place/amount/memo 칼럼은 그대로 두고, "카테고리" 칼럼 하나만
// amount와 memo 사이에 새로 끼워 넣음 (가계부 화면에서 항목별로 묶어 보여주려면 필요)
const COLS = [
  { key: 'idx', label: '', left: 163, width: 57 },
  { key: 'date', label: '날짜', left: 220, width: 180 },
  { key: 'time', label: '시간', left: 400, width: 133 },
  { key: 'place', label: '장소', left: 533, width: 179 },
  { key: 'amount', label: '금액', left: 712, width: 178 },
  { key: 'category', label: '카테고리', left: 890, width: 110 },
  { key: 'memo', label: '메모', left: 1000, width: 205 },
  { key: 'add', label: '+', left: 1205, width: 90 },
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

const TABLE_TOP = 262;
const HEADER_ROW_H = 30;
const ROW_H = 51;
const TABLE_LEFT = 163;
const TABLE_WIDTH = 1132;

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
    return <AppShell activeRoute="/planner/data" contentWidth={1343} contentHeight={954}>{null}</AppShell>;
  }

  if (loading) {
    return (
      <AppShell activeRoute="/planner/data" contentWidth={1343} contentHeight={954}>
        <Text style={[c(163, 120, 400, 28), styles.emptyLabel]}>불러오는 중...</Text>
      </AppShell>
    );
  }

  if (loadError || !planner) {
    return (
      <AppShell activeRoute="/planner/data" contentWidth={1343} contentHeight={954}>
        <Text style={[c(163, 120, 500, 28), styles.emptyLabel]}>{loadError || '여행 정보를 찾을 수 없어요.'}</Text>
      </AppShell>
    );
  }

  return (
    <AppShell activeRoute="/planner/data" contentWidth={1343} contentHeight={1027}>
      <PlannerTripHeader left={0} top={0} title={planner.title} dateRange={`${dot(planner.startDate)} - ${dot(planner.endDate)}`} />
      {/* 예전엔 router.back()으로 눌러서 노트/데이터 사이를 오가던 버튼 — 타임라인처럼
          지금 여행 목록 + "새 여행 만들기"가 뜨는 스위처를 열도록 바꿈 (바로 모달로 안 넘어감) */}
      <Pressable style={c(163, 199, 32, 32)} onPress={() => setSwitcherOpen((v) => !v)}>
        <ArrowCircleIcon size={32} />
      </Pressable>
      <TripSwitcher
        open={switcherOpen}
        onToggle={() => setSwitcherOpen((v) => !v)}
        planners={myPlanners}
        onSelect={switchTrip}
        onCreateNew={() => router.push('/planner/new')}
        style={c(163, 231, 0, 0)}
        hideTrigger
      />

      <PlannerViewToggle left={0} top={0} localTop={222} />

      {/* Table */}
      <View style={[c(TABLE_LEFT, TABLE_TOP, TABLE_WIDTH, HEADER_ROW_H), styles.headerRow]}>
        {COLS.map((col) => (
          <Text key={col.key} style={[c(col.left - TABLE_LEFT, 6, col.width, 20), styles.headerLabel]}>
            {col.label}
          </Text>
        ))}
      </View>

      {rows.map((row, i) => {
        const rowTop = TABLE_TOP + HEADER_ROW_H + i * ROW_H;
        return (
          <View key={row.idx}>
            <View style={[c(TABLE_LEFT, rowTop, TABLE_WIDTH, ROW_H), styles.dataRow]} />
            <Text style={[c(163, rowTop + 16, 57, 20), styles.cellIndex]}>{row.idx}</Text>
            <TextInput
              value={row.date ?? ''}
              onChangeText={(v) => updateCell(row.idx, 'date', v)}
              onBlur={() => persistRow(row.idx)}
              placeholder="날짜"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(240, rowTop + 15, 160, 22), styles.cellInput]}
            />
            <TextInput
              value={row.time ?? ''}
              onChangeText={(v) => updateCell(row.idx, 'time', v)}
              onBlur={() => persistRow(row.idx)}
              placeholder="시간"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(420, rowTop + 15, 133, 22), styles.cellInput]}
            />
            <TextInput
              value={row.place}
              onChangeText={(v) => updateCell(row.idx, 'place', v)}
              onBlur={() => persistRow(row.idx)}
              placeholder="장소"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(543, rowTop + 15, 159, 22), styles.cellInput]}
            />
            <TextInput
              value={row.amount}
              onChangeText={(v) => updateCell(row.idx, 'amount', v)}
              onBlur={() => persistRow(row.idx)}
              placeholder="금액"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(722, rowTop + 15, 158, 22), styles.cellInput]}
            />
            <Pressable style={[c(900, rowTop + 12, 90, 26), styles.categoryChip]} onPress={() => cycleCategory(row)}>
              <Text style={styles.categoryChipText}>{row.category}</Text>
            </Pressable>
            <TextInput
              value={row.memo}
              onChangeText={(v) => updateCell(row.idx, 'memo', v)}
              onBlur={() => persistRow(row.idx)}
              placeholder="메모"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(1010, rowTop + 15, 185, 22), styles.cellInput]}
            />
          </View>
        );
      })}

      <Pressable
        style={[c(TABLE_LEFT, TABLE_TOP + HEADER_ROW_H + rows.length * ROW_H, TABLE_WIDTH, 42), styles.addRow]}
        onPress={addRow}
      >
        <Text style={[c(180, TABLE_TOP + HEADER_ROW_H + rows.length * ROW_H + 11, 30, 20), styles.plus]}>+</Text>
      </Pressable>

      {/* Column dividers */}
      {COLS.slice(1).map((col) => (
        <View
          key={`div-${col.key}`}
          style={[
            c(col.left, TABLE_TOP, 1, HEADER_ROW_H + rows.length * ROW_H),
            { backgroundColor: Colors.primaryMuted },
          ]}
        />
      ))}

      {/* Budget summary box — 총 여행 예산은 아직 입력 화면이 없어서 설정 전엔 비어 보일 수 있음 */}
      <View style={[c(163, TABLE_TOP + HEADER_ROW_H + rows.length * ROW_H + 60, TABLE_WIDTH, 105), styles.budgetBox]}>
        <View style={c(200, 15, 40, 34)}>
          <CardWalletIcon size={36} />
        </View>
        <Text style={[c(258, 22, 350, 24), styles.budgetTitle]}>
          총 여행 예산 : {totalBudget != null ? `₩ ${totalBudget.toLocaleString()}` : '미설정'}
        </Text>

        <View style={[c(258, 61, 320, 10), styles.progressTrack]}>
          <View style={[styles.progressFill, { width: `${Math.round(spentRatio * 100)}%` }]} />
          <Text style={styles.progressLabel}>{Math.round(spentRatio * 100)}%</Text>
        </View>
        <Text style={[c(258, 83, 250, 20), styles.balanceText]}>
          잔액 : {totalBudget != null ? `₩ ${(totalBudget - totalSpent).toLocaleString()}` : '-'}
        </Text>

        <Text style={[c(632, 22, 400, 24), styles.budgetTitle]}>지출 합계 : ₩ {totalSpent.toLocaleString()}</Text>
      </View>
    </AppShell>
  );
}

const styles = {
  headerRow: {
    backgroundColor: '#EAF2FF',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  headerLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  dataRow: {
    borderBottomWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  addRow: {
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  plus: {
    fontFamily: FontFamily.light,
    fontSize: 18,
    color: Colors.primaryMuted,
    textAlign: 'center' as const,
  },
  cellIndex: {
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
  cellText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  emptyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  linkButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  linkButtonText: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primary,
  },
  budgetBox: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  budgetTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
  progressTrack: {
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
