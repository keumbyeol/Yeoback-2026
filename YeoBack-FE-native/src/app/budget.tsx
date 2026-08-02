import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { CategoryCard } from '@/components/budget/CategoryCard';
import { DonutChart, type DonutSegment } from '@/components/budget/DonutChart';
import { ExpenseRow } from '@/components/budget/ExpenseRow';
import { AppShell } from '@/components/common/AppShell';
import { IconBed, IconCamera, IconCar, IconChevronDown, IconChevronRight, IconMoreHorizontal, IconPlus, IconUtensils } from '@/components/common/Icons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const MUTED_GRAY = '#9C9C9C';
const ACCENT_BLUE = '#6C93D6';

const donutData: DonutSegment[] = [
  { label: '숙소', value: 170000, color: '#8979FE' },
  { label: '식비', value: 210000, color: '#FF928B' },
  { label: '교통', value: 360000, color: '#3CC3E0' },
  { label: '관광', value: 170000, color: '#FFAE4B' },
  { label: '기타', value: 42500, color: '#547FF0' },
];

const legendAmounts: Record<string, string> = {
  숙소: '₩ 170000',
  식비: '₩ 210000',
  교통: '₩ 360000',
  관광: '₩ 170000',
  기타: '₩ 42500',
};

const categoryCards = [
  { label: '숙소', icon: <IconBed size={44} color={Colors.primary} /> },
  { label: '식비', icon: <IconUtensils size={44} color={Colors.primary} /> },
  { label: '교통', icon: <IconCar size={44} color={Colors.primary} /> },
  { label: '관광', icon: <IconCamera size={44} color={Colors.primary} /> },
  { label: '기타', icon: <IconMoreHorizontal size={44} color={Colors.primary} /> },
];

const CARD_GAP = 12;
const CARD_WIDTH = 176;

const expenseRows = [
  {
    icon: <IconCamera size={30} color={Colors.primary} />,
    title: '디즈니랜드 예약',
    category: '관광',
    amount: '₩ 130,000',
    date: '04.22',
  },
  {
    icon: <IconCamera size={30} color={Colors.primary} />,
    title: '우에노 동물원 예약',
    category: '관광',
    amount: '₩ 45,000',
    date: '04.22',
  },
  {
    icon: <IconBed size={30} color={Colors.primary} />,
    title: '도쿄 호텔',
    category: '숙소',
    amount: '₩ 170,000',
    date: '04.22',
  },
  {
    icon: <IconCar size={30} color={Colors.primary} />,
    title: '아시아나 항공',
    category: '교통',
    amount: '₩ 320,000',
    date: '04.22',
  },
];

const tripOptions = ['도쿄 여행', '싱가포르 연수', '부산 여행'];

export default function BudgetScreen() {
  const [tripPickerOpen, setTripPickerOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState('도쿄 여행');
  const [showAllExpenses, setShowAllExpenses] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [customCategories, setCustomCategories] = useState<string[]>([]);

  const submitNewCategory = () => {
    const name = newCategoryName.trim();
    if (name) setCustomCategories((prev) => [...prev, name]);
    setNewCategoryName('');
    setAddingCategory(false);
  };

  return (
    <AppShell activeRoute="/budget" contentWidth={1343} contentHeight={1500}>
      <View style={abs(0, 0, 1343, 1500)}>
        <Text style={[abs(165, 98, 250, 40), styles.title]}>여행 예산</Text>
        <Text style={[abs(165, 146, 400, 24), styles.subtitle]}>여행의 예산을 쉽게 관리해 보세요</Text>

        <Pressable style={abs(1075, 148, 130, 24)} onPress={() => setTripPickerOpen((v) => !v)}>
          <View style={styles.tripSelector}>
            <Text style={styles.tripSelectorText}>{selectedTrip}</Text>
            <IconChevronDown size={16} color={Colors.primary} />
          </View>
        </Pressable>

        {tripPickerOpen && (
          <View style={[abs(1075, 176, 160), styles.tripDropdown]}>
            {tripOptions.map((name) => (
              <Pressable
                key={name}
                style={styles.tripDropdownRow}
                onPress={() => {
                  setSelectedTrip(name);
                  setTripPickerOpen(false);
                }}
              >
                <Text style={styles.tripDropdownText}>{name}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Summary card */}
        <View style={[abs(228, 213, 880, 277), styles.summaryCard]}>
          <Text style={[abs(95, 45, 150, 24), styles.summaryLabel]}>총 예산</Text>
          <Text style={[abs(95, 75, 320, 40), styles.summaryAmount]}>₩ 1,586,000</Text>
          <Text style={[abs(95, 155, 150, 24), styles.summaryLabel]}>지출 금액</Text>
          <Text style={[abs(95, 192, 320, 40), styles.spentAmount]}>
            ₩ 908,000 <Text style={styles.spentPercent}>(60%)</Text>
          </Text>

          <View style={abs(435, 44, 200, 200)}>
            <DonutChart data={donutData} size={200} strokeWidth={34} centerLabel="지출 비율" centerLabelColor={Colors.primary} />
          </View>

          <View style={abs(715, 85, 200, 130 + customCategories.length * 21)}>
            {donutData.map((seg, i) => (
              <View key={seg.label} style={[styles.legendRow, { top: i * 21 }]}>
                <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                <Text style={styles.legendLabel}>{seg.label}</Text>
                <Text style={styles.legendAmount}>{legendAmounts[seg.label]}</Text>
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

        {categoryCards.map((card, i) => (
          <CategoryCard
            key={card.label}
            icon={card.icon}
            label={card.label}
            amount="₩ 300,000"
            sub="/ ₩ 170,000"
            percent={60}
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

        <View style={[abs(228, 1032, 880, 400), styles.listCard]}>
          {expenseRows.map((row, i) => (
            <ExpenseRow key={row.title} {...row} showDivider={i < expenseRows.length - 1} />
          ))}
        </View>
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
