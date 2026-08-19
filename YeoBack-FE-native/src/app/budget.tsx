import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { CategoryCard } from '@/components/budget/CategoryCard';
import { DonutChart, type DonutSegment } from '@/components/budget/DonutChart';
import { ExpenseRow } from '@/components/budget/ExpenseRow';
import { AppShell } from '@/components/common/AppShell';
import { IconBed, IconCamera, IconCar, IconChevronDown, IconChevronRight, IconMoreHorizontal, IconPlus, IconUtensils } from '@/components/common/Icons';
import { Colors, FontFamily } from '@/constants/theme';
import { getMyPlanners, getPlanner, type ExpenseCategory, type Planner, type PlannerExpense } from '@/lib/api/planner';
import { setActivePlannerIdImmediate, useActivePlannerId } from '@/lib/planner/activePlanner';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const MUTED_GRAY = '#9C9C9C';
const ACCENT_BLUE = '#6C93D6';

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  숙소: '#8979FE',
  식비: '#FF928B',
  교통: '#3CC3E0',
  관광: '#FFAE4B',
  기타: '#547FF0',
};

const CATEGORY_ICON: Record<ExpenseCategory, (size: number) => React.ReactNode> = {
  숙소: (size) => <IconBed size={size} color={Colors.primary} />,
  식비: (size) => <IconUtensils size={size} color={Colors.primary} />,
  교통: (size) => <IconCar size={size} color={Colors.primary} />,
  관광: (size) => <IconCamera size={size} color={Colors.primary} />,
  기타: (size) => <IconMoreHorizontal size={size} color={Colors.primary} />,
};

const CATEGORIES: ExpenseCategory[] = ['숙소', '식비', '교통', '관광', '기타'];

const CARD_GAP = 12;
const CARD_WIDTH = 176;

const formatWon = (v: number) => `₩ ${v.toLocaleString('ko-KR')}`;

export default function BudgetScreen() {
  const [activePlannerId, setActivePlannerId] = useActivePlannerId();
  const [tripPickerOpen, setTripPickerOpen] = useState(false);
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [planner, setPlanner] = useState<Planner | null>(null);
  const [expenses, setExpenses] = useState<PlannerExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllExpenses, setShowAllExpenses] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [customCategories, setCustomCategories] = useState<string[]>([]);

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

  const selectedPlannerId = activePlannerId ?? planners[0]?.plannerId ?? null;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!selectedPlannerId) {
        setPlanner(null);
        setExpenses([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await getPlanner(selectedPlannerId);
        if (!cancelled) {
          setPlanner(data);
          setExpenses(data.expenses ?? []);
        }
      } catch (e) {
        if (!cancelled) {
          setPlanner(null);
          setExpenses([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedPlannerId]);

  const selectTrip = async (id: number) => {
    await setActivePlannerIdImmediate(id);
    setActivePlannerId(id);
    setTripPickerOpen(false);
  };

  const submitNewCategory = () => {
    const name = newCategoryName.trim();
    if (name) setCustomCategories((prev) => [...prev, name]);
    setNewCategoryName('');
    setAddingCategory(false);
  };

  const totalBudget = planner?.totalBudget ?? 0;
  const totalSpent = useMemo(() => expenses.reduce((sum, e) => sum + (e.amount ?? 0), 0), [expenses]);
  const spentPercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const spentByCategory = useMemo(() => {
    const map: Record<ExpenseCategory, number> = { 숙소: 0, 식비: 0, 교통: 0, 관광: 0, 기타: 0 };
    for (const e of expenses) {
      const cat = (e.category ?? '기타') as ExpenseCategory;
      map[cat] = (map[cat] ?? 0) + (e.amount ?? 0);
    }
    return map;
  }, [expenses]);

  const donutData: DonutSegment[] = CATEGORIES.map((label) => ({
    label,
    value: spentByCategory[label],
    color: CATEGORY_COLORS[label],
  }));

  const sortedExpenses = useMemo(
    () => [...expenses].sort((a, b) => (a.itemOrder ?? 0) - (b.itemOrder ?? 0)).reverse(),
    [expenses]
  );
  const visibleExpenses = showAllExpenses ? sortedExpenses : sortedExpenses.slice(0, 4);

  return (
    <AppShell activeRoute="/budget" contentWidth={1343} contentHeight={1500}>
      <View style={abs(0, 0, 1343, 1500)}>
        <Text style={[abs(165, 98, 250, 40), styles.title]}>여행 예산</Text>
        <Text style={[abs(165, 146, 400, 24), styles.subtitle]}>여행의 예산을 쉽게 관리해 보세요</Text>

        <Pressable style={abs(1075, 148, 130, 24)} onPress={() => setTripPickerOpen((v) => !v)}>
          <View style={styles.tripSelector}>
            <Text style={styles.tripSelectorText} numberOfLines={1}>
              {planner?.title ?? '여행 선택'}
            </Text>
            <IconChevronDown size={16} color={Colors.primary} />
          </View>
        </Pressable>

        {tripPickerOpen && (
          <View style={[abs(1075, 176, 160), styles.tripDropdown]}>
            {planners.length === 0 ? (
              <Text style={[styles.tripDropdownText, { paddingHorizontal: 16, paddingVertical: 8 }]}>
                여행이 없어요
              </Text>
            ) : (
              planners.map((p) => (
                <Pressable key={p.plannerId} style={styles.tripDropdownRow} onPress={() => selectTrip(p.plannerId)}>
                  <Text style={styles.tripDropdownText} numberOfLines={1}>
                    {p.title}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        )}

        {loading ? (
          <Text style={[abs(228, 240, 400, 24), styles.subtitle]}>불러오는 중...</Text>
        ) : !planner ? (
          <Text style={[abs(228, 240, 400, 24), styles.subtitle]}>여행을 먼저 만들어 보세요</Text>
        ) : (
          <>
            {/* Summary card */}
            <View style={[abs(228, 213, 880, 277), styles.summaryCard]}>
              <Text style={[abs(95, 45, 150, 24), styles.summaryLabel]}>총 예산</Text>
              <Text style={[abs(95, 75, 320, 40), styles.summaryAmount]}>
                {planner.totalBudget != null ? formatWon(planner.totalBudget) : '미설정'}
              </Text>
              <Text style={[abs(95, 155, 150, 24), styles.summaryLabel]}>지출 금액</Text>
              <Text style={[abs(95, 192, 320, 40), styles.spentAmount]}>
                {formatWon(totalSpent)} {totalBudget > 0 && <Text style={styles.spentPercent}>({spentPercent}%)</Text>}
              </Text>

              <View style={abs(435, 44, 200, 200)}>
                <DonutChart data={donutData} size={200} strokeWidth={34} centerLabel="지출 비율" centerLabelColor={Colors.primary} />
              </View>

              <View style={abs(715, 85, 200, 130 + customCategories.length * 21)}>
                {donutData.map((seg, i) => (
                  <View key={seg.label} style={[styles.legendRow, { top: i * 21 }]}>
                    <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                    <Text style={styles.legendLabel}>{seg.label}</Text>
                    <Text style={styles.legendAmount}>{formatWon(seg.value)}</Text>
                  </View>
                ))}
                {customCategories.map((name, i) => (
                  <View key={`${name}-${i}`} style={[styles.legendRow, { top: (5 + i) * 21 }]}>
                    <View style={[styles.legendDot, { backgroundColor: MUTED_GRAY }]} />
                    <Text style={styles.legendLabel}>{name}</Text>
                    <Text style={styles.legendAmount}>₩ 0</Text>
                  </View>
                ))}
                {addingCategory ? (
                  <View style={[styles.legendRow, { top: (5 + customCategories.length) * 21 }]}>
                    <TextInput
                      autoFocus
                      value={newCategoryName}
                      onChangeText={setNewCategoryName}
                      onSubmitEditing={submitNewCategory}
                      onBlur={submitNewCategory}
                      placeholder="항목 이름"
                      placeholderTextColor={MUTED_GRAY}
                      style={styles.addItemInput}
                    />
                  </View>
                ) : (
                  <Pressable
                    style={[styles.legendRow, { top: (5 + customCategories.length) * 21 + 8 }]}
                    onPress={() => setAddingCategory(true)}
                  >
                    <IconPlus size={11} color={MUTED_GRAY} />
                    <Text style={styles.addItemText}> 항목 추가</Text>
                  </Pressable>
                )}
              </View>
            </View>

            <Text style={[abs(228, 558, 300, 32), styles.sectionTitle]}>항목별 예산</Text>

            {CATEGORIES.map((label, i) => (
              <CategoryCard
                key={label}
                icon={CATEGORY_ICON[label](44)}
                label={label}
                amount={formatWon(spentByCategory[label])}
                sub={totalSpent > 0 ? `전체의 ${Math.round((spentByCategory[label] / totalSpent) * 100)}%` : ''}
                percent={totalSpent > 0 ? Math.round((spentByCategory[label] / totalSpent) * 100) : 0}
                style={abs(223 + i * (CARD_WIDTH + CARD_GAP), 623)}
              />
            ))}

            <Text style={[abs(228, 990, 300, 32), styles.sectionTitle]}>최근 지출 내역</Text>
            <Pressable style={abs(955, 994, 130, 26)} onPress={() => setShowAllExpenses((v) => !v)}>
              <View style={styles.viewAllRow}>
                <Text style={styles.viewAllText}>{showAllExpenses ? '간략히 보기' : '전체 보기'}</Text>
                <View style={{ transform: [{ rotate: showAllExpenses ? '90deg' : '0deg' }] }}>
                  <IconChevronRight size={16} color={Colors.primary} />
                </View>
              </View>
            </Pressable>

            <View style={[abs(228, 1032, 880, Math.max(100, visibleExpenses.length * 100)), styles.listCard]}>
              {visibleExpenses.length === 0 ? (
                <Text style={[abs(0, 38, 880, 24), styles.subtitle, { textAlign: 'center' }]}>
                  아직 지출 내역이 없어요
                </Text>
              ) : (
                visibleExpenses.map((row, i) => (
                  <ExpenseRow
                    key={row.expenseId}
                    icon={CATEGORY_ICON[(row.category ?? '기타') as ExpenseCategory](30)}
                    title={row.place || row.memo || '지출 항목'}
                    category={row.category ?? '기타'}
                    amount={row.amount != null ? formatWon(row.amount) : '-'}
                    date={row.date ?? ''}
                    showDivider={i < visibleExpenses.length - 1}
                  />
                ))
              )}
            </View>
          </>
        )}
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
  tripSelector: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'flex-end' as const,
    gap: 4,
  },
  tripSelectorText: {
    fontFamily: FontFamily.regular,
    fontSize: 18,
    color: Colors.primary,
  },
  tripDropdown: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    boxShadow: '0px 4px 16px rgba(0, 31, 97, 0.08)',
    paddingVertical: 6,
    zIndex: 20,
  },
  tripDropdownRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tripDropdownText: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
  },
  summaryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 14,
    boxShadow: '0px 4px 16px rgba(0, 31, 97, 0.08)',
  },
  summaryLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 18,
    color: Colors.textBody,
  },
  summaryAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    color: Colors.primary,
  },
  spentAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: ACCENT_BLUE,
  },
  spentPercent: {
    fontFamily: FontFamily.regular,
    fontSize: 20,
    color: MUTED_GRAY,
  },
  legendRow: {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  legendLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textBody,
    width: 32,
  },
  legendAmount: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: MUTED_GRAY,
  },
  addItemText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: MUTED_GRAY,
  },
  addItemInput: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: MUTED_GRAY,
    padding: 0,
    width: 140,
    outlineStyle: 'none' as any,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 24,
    color: Colors.primary,
  },
  viewAllRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'flex-end' as const,
    gap: 2,
  },
  viewAllText: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primary,
  },
  listCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 14,
    boxShadow: '0px 4px 16px rgba(0, 31, 97, 0.08)',
    overflow: 'hidden' as const,
  },
};
