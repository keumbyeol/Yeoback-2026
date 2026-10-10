import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { CategoryCard } from '@/features/planner/budget/components/CategoryCard';
import { DonutChart, type DonutSegment } from '@/features/planner/budget/components/DonutChart';
import { ExpenseRow } from '@/features/planner/budget/components/ExpenseRow';
import { AppShell } from '@/common/components/layout/AppShell';
import {
  IconBed,
  IconCamera,
  IconCar,
  IconChevronDown,
  IconChevronRight,
  IconMoreHorizontal,
  IconPlus,
  IconUtensils,
} from '@/common/components/icon/Icons';
import { Colors, FontFamily } from '@/constants/theme';
import {
  getMyPlanners,
  getPlanner,
  type ExpenseCategory,
  type Planner,
} from '@/api/planner';
import {
  setActivePlannerIdImmediate,
  useActivePlannerId,
} from '@/features/planner/hooks/useActivePlanner';

const MUTED_GRAY = '#9C9C9C';
const ACCENT_BLUE = '#6C93D6';

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  숙소: '#8979FE',
  식비: '#FF928B',
  교통: '#3CC3E0',
  관광: '#FFAE4B',
  기타: '#547FF0',
};

const CATEGORY_ICON: Record<
  ExpenseCategory,
  (size: number) => React.ReactNode
> = {
  숙소: (size) => <IconBed size={size} color={Colors.primary} />,
  식비: (size) => <IconUtensils size={size} color={Colors.primary} />,
  교통: (size) => <IconCar size={size} color={Colors.primary} />,
  관광: (size) => <IconCamera size={size} color={Colors.primary} />,
  기타: (size) => <IconMoreHorizontal size={size} color={Colors.primary} />,
};

const CATEGORIES: ExpenseCategory[] = [
  '숙소',
  '식비',
  '교통',
  '관광',
  '기타',
];

const CARD_GAP = 12;

const formatWon = (v: number) => `₩ ${v.toLocaleString('ko-KR')}`;

/** 타임라인(details) 및 지출(expenses) 데이터에서 price/amount 값을 추출 */
const parsePrice = (item: any): number => {
  const val = item?.price ?? item?.amount ?? item?.customPrice;

  if (!val) return 0;
  if (typeof val === 'number') return val;

  const num = Number(String(val).replace(/[^0-9.-]/g, ''));

  return isNaN(num) ? 0 : num;
};

/** 타임라인 카드의 '식당' 태그/타입을 '식비' 카테고리로 자동 변환 */
const parseCategory = (item: any): ExpenseCategory => {
  const rawCat = item?.category || item?.customTag || item?.placeType;

  if (
    rawCat === '식당' ||
    rawCat === 'RESTAURANT' ||
    rawCat === '식비'
  ) {
    return '식비';
  }

  if (rawCat === '숙소' || rawCat === 'ACCOMMODATION') {
    return '숙소';
  }

  if (rawCat === '교통') return '교통';
  if (rawCat === '관광') return '관광';

  return '기타';
};

export default function BudgetScreen() {
  const [activePlannerId, setActivePlannerId] = useActivePlannerId();

  const [tripPickerOpen, setTripPickerOpen] = useState(false);
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [planner, setPlanner] = useState<Planner | null>(null);
  const [allItems, setAllItems] = useState<any[]>([]);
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

        if (!cancelled) {
          setPlanners(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        if (!cancelled) {
          setPlanners([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedPlannerId =
    activePlannerId ?? planners[0]?.plannerId ?? null;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!selectedPlannerId) {
        setPlanner(null);
        setAllItems([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = await getPlanner(selectedPlannerId);

        if (!cancelled) {
          setPlanner(data);

          const details = (data.details ?? []).map((d: any) => ({
            ...d,
            isDetail: true,
            title: d.placeName || d.customTitle || '일정 항목',
            category: parseCategory(d),
          }));

          const expenses = (data.expenses ?? []).map((e: any) => ({
            ...e,
            title: e.place || e.memo || '지출 항목',
            category: parseCategory(e),
          }));

          setAllItems([...details, ...expenses]);
        }
      } catch (e) {
        if (!cancelled) {
          setPlanner(null);
          setAllItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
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

    if (name) {
      setCustomCategories((prev) => [...prev, name]);
    }

    setNewCategoryName('');
    setAddingCategory(false);
  };

  // '식당'으로 태그된 타임라인 항목도 '식비'로 정확히 분류하여 금액 합산
  const spentByCategory = useMemo(() => {
    const map: Record<ExpenseCategory, number> = {
      숙소: 0,
      식비: 0,
      교통: 0,
      관광: 0,
      기타: 0,
    };

    for (const item of allItems) {
      const cat = parseCategory(item);
      const price = parsePrice(item);

      map[cat] = (map[cat] ?? 0) + price;
    }

    return map;
  }, [allItems]);

  // 총 지출 금액 합산
  const totalSpent = useMemo(() => {
    return Object.values(spentByCategory).reduce(
      (sum, v) => sum + v,
      0,
    );
  }, [spentByCategory]);

  const totalBudget = planner?.totalBudget ?? 0;

  const spentPercent =
    totalBudget > 0
      ? Math.round((totalSpent / totalBudget) * 100)
      : 0;

  const donutData: DonutSegment[] = CATEGORIES.map((label) => ({
    label,
    value: spentByCategory[label],
    color: CATEGORY_COLORS[label],
  }));

  const visibleExpenses = showAllExpenses
    ? allItems
    : allItems.slice(0, 4);

  return (
    <AppShell
      activeRoute="/planner/budget/budget"
      mode="planner"
      flexContent
    >
      <ScrollView
        style={styles.fill}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.page}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>여행 예산</Text>
              <Text style={styles.subtitle}>
                여행의 예산을 쉽게 관리해 보세요
              </Text>
            </View>

            <View>
              <Pressable
                onPress={() => setTripPickerOpen((v) => !v)}
              >
                <View style={styles.tripSelector}>
                  <Text
                    style={styles.tripSelectorText}
                    numberOfLines={1}
                  >
                    {planner?.title ?? '여행 선택'}
                  </Text>

                  <IconChevronDown
                    size={16}
                    color={Colors.primary}
                  />
                </View>
              </Pressable>

              {tripPickerOpen && (
                <View style={styles.tripDropdown}>
                  {planners.length === 0 ? (
                    <Text
                      style={[
                        styles.tripDropdownText,
                        {
                          paddingHorizontal: 16,
                          paddingVertical: 8,
                        },
                      ]}
                    >
                      여행이 없어요
                    </Text>
                  ) : (
                    planners.map((p) => (
                      <Pressable
                        key={p.plannerId}
                        style={styles.tripDropdownRow}
                        onPress={() => selectTrip(p.plannerId)}
                      >
                        <Text
                          style={styles.tripDropdownText}
                          numberOfLines={1}
                        >
                          {p.title}
                        </Text>
                      </Pressable>
                    ))
                  )}
                </View>
              )}
            </View>
          </View>

          {loading ? (
            <Text style={styles.subtitle}>
              불러오는 중...
            </Text>
          ) : !planner ? (
            <Text style={styles.subtitle}>
              여행을 먼저 만들어 보세요
            </Text>
          ) : (
            <>
              <View style={styles.summaryCard}>
                <View style={styles.summaryLeftCol}>
                  <View style={styles.summaryGroup}>
                    <Text style={styles.summaryLabel}>
                      총 예산
                    </Text>
                    <Text style={styles.summaryAmount}>
                      {planner.totalBudget != null
                        ? formatWon(planner.totalBudget)
                        : '미설정'}
                    </Text>
                  </View>

                  <View style={styles.summaryGroup}>
                    <Text style={styles.summaryLabel}>
                      지출 금액
                    </Text>
                    <Text style={styles.spentAmount}>
                      {formatWon(totalSpent)}{' '}
                      {totalBudget > 0 && (
                        <Text style={styles.spentPercent}>
                          ({spentPercent}%)
                        </Text>
                      )}
                    </Text>
                  </View>
                </View>

                <DonutChart
                  data={donutData}
                  size={200}
                  strokeWidth={34}
                  centerLabel="지출 비율"
                  centerLabelColor={Colors.primary}
                />

                <View style={styles.legendCol}>
                  {donutData.map((seg) => (
                    <View
                      key={seg.label}
                      style={styles.legendRow}
                    >
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: seg.color },
                        ]}
                      />

                      <Text style={styles.legendLabel}>
                        {seg.label}
                      </Text>

                      <Text style={styles.legendAmount}>
                        {formatWon(seg.value)}
                      </Text>
                    </View>
                  ))}

                  {customCategories.map((name, i) => (
                    <View
                      key={`${name}-${i}`}
                      style={styles.legendRow}
                    >
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: MUTED_GRAY },
                        ]}
                      />

                      <Text style={styles.legendLabel}>
                        {name}
                      </Text>

                      <Text style={styles.legendAmount}>
                        ₩ 0
                      </Text>
                    </View>
                  ))}

                  {addingCategory ? (
                    <View style={styles.legendRow}>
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
                      style={[
                        styles.legendRow,
                        { marginTop: 8 },
                      ]}
                      onPress={() => setAddingCategory(true)}
                    >
                      <IconPlus
                        size={11}
                        color={MUTED_GRAY}
                      />
                      <Text style={styles.addItemText}>
                        {' '}항목 추가
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>

              <Text style={styles.sectionTitle}>
                항목별 예산
              </Text>

              <View style={styles.categoryRow}>
                {CATEGORIES.map((label) => (
                  <CategoryCard
                    key={label}
                    icon={CATEGORY_ICON[label](44)}
                    label={label}
                    amount={formatWon(spentByCategory[label])}
                    sub={
                      totalSpent > 0
                        ? `전체의 ${Math.round(
                            (spentByCategory[label] / totalSpent) * 100,
                          )}%`
                        : ''
                    }
                    percent={
                      totalSpent > 0
                        ? Math.round(
                            (spentByCategory[label] / totalSpent) * 100,
                          )
                        : 0
                    }
                  />
                ))}
              </View>

              <View style={styles.recentHeaderRow}>
                <Text style={styles.sectionTitle}>
                  최근 지출 내역
                </Text>

                <Pressable
                  onPress={() =>
                    setShowAllExpenses((v) => !v)
                  }
                >
                  <View style={styles.viewAllRow}>
                    <Text style={styles.viewAllText}>
                      {showAllExpenses
                        ? '간략히 보기'
                        : '전체 보기'}
                    </Text>

                    <View
                      style={{
                        transform: [
                          {
                            rotate: showAllExpenses
                              ? '90deg'
                              : '0deg',
                          },
                        ],
                      }}
                    >
                      <IconChevronRight
                        size={16}
                        color={Colors.primary}
                      />
                    </View>
                  </View>
                </Pressable>
              </View>

              <View style={styles.listCard}>
                {visibleExpenses.length === 0 ? (
                  <Text
                    style={[
                      styles.subtitle,
                      styles.emptyExpenseText,
                    ]}
                  >
                    아직 지출 내역이 없어요
                  </Text>
                ) : (
                  visibleExpenses.map((row: any, i) => {
                    const priceVal = parsePrice(row);
                    const validCat = parseCategory(row);

                    return (
                      <ExpenseRow
                        key={row.detailId || row.expenseId || i}
                        icon={CATEGORY_ICON[validCat](30)}
                        title={row.title}
                        category={validCat}
                        amount={
                          priceVal > 0
                            ? formatWon(priceVal)
                            : '-'
                        }
                        date={row.date || '2026.09.08'}
                        showDivider={
                          i < visibleExpenses.length - 1
                        }
                      />
                    );
                  })
                )}
              </View>
            </>
          )}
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

  headerRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
    gap: 20,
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
    marginTop: 8,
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
    position: 'absolute' as const,
    top: 28,
    right: 0,
    width: 160,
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
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    flexWrap: 'wrap' as const,
    gap: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 14,
    boxShadow: '0px 4px 16px rgba(0, 31, 97, 0.08)',
    paddingHorizontal: 60,
    paddingVertical: 45,
  },

  summaryLeftCol: {
    gap: 40,
  },

  summaryGroup: {
    gap: 6,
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

  legendCol: {
    width: 200,
    gap: 7,
  },

  legendRow: {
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

  categoryRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: CARD_GAP,
  },

  recentHeaderRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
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

  emptyExpenseText: {
    textAlign: 'center' as const,
    paddingVertical: 38,
  },
};