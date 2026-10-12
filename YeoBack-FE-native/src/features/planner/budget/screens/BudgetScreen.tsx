
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CategoryCard } from '@/features/planner/budget/components/CategoryCard';
import {
  DonutChart,
  type DonutSegment,
} from '@/features/planner/budget/components/DonutChart';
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

import { Colors } from '@/constants/theme';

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
  기타: (size) => (
    <IconMoreHorizontal size={size} color={Colors.primary} />
  ),
};

const CATEGORIES: ExpenseCategory[] = [
  '숙소',
  '식비',
  '교통',
  '관광',
  '기타',
];

const formatWon = (value: number) =>
  `₩ ${value.toLocaleString('ko-KR')}`;

const parsePrice = (item: any): number => {
  const value = item?.price ?? item?.amount ?? item?.customPrice;

  if (!value) return 0;
  if (typeof value === 'number') return value;

  const parsed = Number(
    String(value).replace(/[^0-9.-]/g, ''),
  );

  return Number.isNaN(parsed) ? 0 : parsed;
};

const parseCategory = (item: any): ExpenseCategory => {
  const rawCategory =
    item?.category || item?.customTag || item?.placeType;

  if (
    rawCategory === '식당' ||
    rawCategory === 'RESTAURANT' ||
    rawCategory === '식비'
  ) {
    return '식비';
  }

  if (
    rawCategory === '숙소' ||
    rawCategory === 'ACCOMMODATION'
  ) {
    return '숙소';
  }

  if (rawCategory === '교통') return '교통';
  if (rawCategory === '관광') return '관광';

  return '기타';
};

export default function BudgetScreen() {
  const [activePlannerId, setActivePlannerId] =
    useActivePlannerId();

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
      } catch (error) {
        console.error('여행 목록 조회 실패:', error);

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

          const details = (data.details ?? []).map((detail: any) => ({
            ...detail,
            isDetail: true,
            title:
              detail.placeName ||
              detail.customTitle ||
              '일정 항목',
            category: parseCategory(detail),
          }));

          const expenses = (data.expenses ?? []).map((expense: any) => ({
            ...expense,
            title:
              expense.place ||
              expense.memo ||
              '지출 항목',
            category: parseCategory(expense),
          }));

          setAllItems([...details, ...expenses]);
        }
      } catch (error) {
        console.error('여행 예산 조회 실패:', error);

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
      setCustomCategories((previous) => [...previous, name]);
    }

    setNewCategoryName('');
    setAddingCategory(false);
  };

  const spentByCategory = useMemo(() => {
    const amounts: Record<ExpenseCategory, number> = {
      숙소: 0,
      식비: 0,
      교통: 0,
      관광: 0,
      기타: 0,
    };

    for (const item of allItems) {
      const category = parseCategory(item);
      const price = parsePrice(item);

      amounts[category] += price;
    }

    return amounts;
  }, [allItems]);

  const totalSpent = useMemo(
    () =>
      Object.values(spentByCategory).reduce(
        (sum, amount) => sum + amount,
        0,
      ),
    [spentByCategory],
  );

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
        className="min-w-0 flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full gap-6 p-5 tablet:p-8">
          <View className="z-20 flex-row flex-wrap items-start justify-between gap-5">
            <View className="gap-2">
              <Text className="font-nanum text-[28px] text-text">
                여행 예산
              </Text>

              <Text className="font-pretendard text-[18px] text-text">
                여행의 예산을 쉽게 관리해 보세요
              </Text>
            </View>

            <View className="relative z-20 max-w-full">
              <Pressable
                onPress={() =>
                  setTripPickerOpen((previous) => !previous)
                }
                className="flex-row items-center justify-end gap-1"
                accessibilityRole="button"
                accessibilityLabel="여행 선택"
              >
                <Text
                  className="max-w-[220px] font-pretendard text-[18px] text-text"
                  numberOfLines={1}
                >
                  {planner?.title ?? '여행 선택'}
                </Text>

                <IconChevronDown
                  size={16}
                  color="#253449"
                />
              </Pressable>

              {tripPickerOpen && (
                <View className="absolute right-0 top-[28px] z-30 w-[180px] overflow-hidden rounded-[14px] bg-surface py-1.5 shadow-panel">
                  {planners.length === 0 ? (
                    <Text className="px-4 py-2 font-pretendard text-[15px] text-text">
                      여행이 없어요
                    </Text>
                  ) : (
                    <ScrollView
                      nestedScrollEnabled
                      style={{ maxHeight: 280 }}
                      showsVerticalScrollIndicator={false}
                    >
                      {planners.map((item) => (
                        <Pressable
                          key={item.plannerId}
                          className="px-4 py-2 active:bg-surface-muted"
                          onPress={() =>
                            void selectTrip(item.plannerId)
                          }
                        >
                          <Text
                            className="font-pretendard text-[15px] text-text"
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  )}
                </View>
              )}
            </View>
          </View>

          {loading ? (
            <Text className="font-pretendard text-[18px] text-text-secondary">
              불러오는 중...
            </Text>
          ) : !planner ? (
            <Text className="font-pretendard text-[18px] text-text-secondary">
              여행을 먼저 만들어 보세요
            </Text>
          ) : (
            <>
              <View className="flex-row flex-wrap items-center justify-between gap-10 rounded-[14px] bg-white/60 px-6 py-8 shadow-card tablet:px-[60px] tablet:py-[45px]">
                <View className="gap-10">
                  <View className="gap-1.5">
                    <Text className="font-pretendard text-[18px] text-text">
                      총 예산
                    </Text>

                    <Text className="font-pretendard-bold text-[32px] text-text">
                      {planner.totalBudget != null
                        ? formatWon(planner.totalBudget)
                        : '미설정'}
                    </Text>
                  </View>

                  <View className="gap-1.5">
                    <Text className="font-pretendard text-[18px] text-text">
                      지출 금액
                    </Text>

                    <Text className="font-pretendard-bold text-[28px] text-[#6C93D6]">
                      {formatWon(totalSpent)}{' '}
                      {totalBudget > 0 && (
                        <Text className="font-pretendard text-[20px] text-text-muted">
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

                <View className="w-[200px] gap-[7px]">
                  {donutData.map((segment) => (
                    <View
                      key={segment.label}
                      className="flex-row items-center"
                    >
                      <View
                        className="mr-2 h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: segment.color,
                        }}
                      />

                      <Text className="w-8 font-pretendard text-[14px] text-text">
                        {segment.label}
                      </Text>

                      <Text className="font-pretendard text-[14px] text-text-muted">
                        {formatWon(segment.value)}
                      </Text>
                    </View>
                  ))}

                  {customCategories.map((name, index) => (
                    <View
                      key={`${name}-${index}`}
                      className="flex-row items-center"
                    >
                      <View
                        className="mr-2 h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: MUTED_GRAY,
                        }}
                      />

                      <Text
                        className="min-w-0 flex-1 font-pretendard text-[14px] text-text"
                        numberOfLines={1}
                      >
                        {name}
                      </Text>

                      <Text className="font-pretendard text-[14px] text-text-muted">
                        ₩ 0
                      </Text>
                    </View>
                  ))}

                  {addingCategory ? (
                    <View className="flex-row items-center">
                      <TextInput
                        autoFocus
                        value={newCategoryName}
                        onChangeText={setNewCategoryName}
                        onSubmitEditing={submitNewCategory}
                        onBlur={submitNewCategory}
                        placeholder="항목 이름"
                        placeholderTextColor={MUTED_GRAY}
                        className="h-7 w-[140px] border-b border-text-muted p-0 font-pretendard text-[12px] text-text"
                      />
                    </View>
                  ) : (
                    <Pressable
                      className="mt-2 flex-row items-center active:opacity-60"
                      onPress={() => setAddingCategory(true)}
                    >
                      <IconPlus
                        size={11}
                        color={MUTED_GRAY}
                      />

                      <Text className="font-pretendard text-[12px] text-text-muted">
                        {' '}항목 추가
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>

              <Text className="font-pretendard-semibold text-[24px] text-text">
                항목별 예산
              </Text>

              <View className="flex-row flex-wrap gap-3">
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

              <View className="flex-row flex-wrap items-center justify-between gap-3">
                <Text className="font-pretendard-semibold text-[24px] text-text">
                  최근 지출 내역
                </Text>

                <Pressable
                  onPress={() =>
                    setShowAllExpenses((previous) => !previous)
                  }
                  className="flex-row items-center justify-end gap-0.5 active:opacity-60"
                >
                  <Text className="font-pretendard text-[16px] text-text">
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
                      color="#253449"
                    />
                  </View>
                </Pressable>
              </View>

              <View className="w-full overflow-hidden rounded-[14px] bg-white/60 shadow-card">
                {visibleExpenses.length === 0 ? (
                  <Text className="py-[38px] text-center font-pretendard text-[18px] text-text-secondary">
                    아직 지출 내역이 없어요
                  </Text>
                ) : (
                  visibleExpenses.map((row: any, index) => {
                    const price = parsePrice(row);
                    const category = parseCategory(row);

                    return (
                      <ExpenseRow
                        key={
                          row.detailId ||
                          row.expenseId ||
                          index
                        }
                        icon={CATEGORY_ICON[category](30)}
                        title={row.title}
                        category={category}
                        amount={
                          price > 0
                            ? formatWon(price)
                            : '-'
                        }
                        date={row.date || '2026.09.08'}
                        showDivider={
                          index < visibleExpenses.length - 1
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
