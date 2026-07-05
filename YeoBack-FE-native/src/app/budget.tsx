import { Pressable, Text, View } from 'react-native';

import { CategoryCard } from '@/components/budget/CategoryCard';
import { DonutChart, type DonutSegment } from '@/components/budget/DonutChart';
import { ExpenseRow } from '@/components/budget/ExpenseRow';
import { Header } from '@/components/common/Header';
import { IconBed, IconCamera, IconCar, IconChevronDown, IconChevronRight, IconMoreHorizontal, IconPlus, IconUtensils } from '@/components/common/Icons';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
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

export default function BudgetScreen() {
  return (
    <ScreenCanvas width={1655} height={1500}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/budget" />

      <View style={abs(313, 96, 1343, 1500)}>
        <Text style={[abs(165, 98, 250, 40), styles.title]}>여행 예산</Text>
        <Text style={[abs(165, 146, 400, 24), styles.subtitle]}>여행의 예산을 쉽게 관리해 보세요</Text>

        <Pressable style={abs(1075, 148, 130, 24)}>
          <View style={styles.tripSelector}>
            <Text style={styles.tripSelectorText}>도쿄 여행</Text>
            <IconChevronDown size={16} color={Colors.primary} />
          </View>
        </Pressable>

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

          <View style={abs(715, 85, 160, 130)}>
            {donutData.map((seg, i) => (
              <View key={seg.label} style={[styles.legendRow, { top: i * 21 }]}>
                <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                <Text style={styles.legendLabel}>{seg.label}</Text>
                <Text style={styles.legendAmount}>{legendAmounts[seg.label]}</Text>
              </View>
            ))}
            <View style={[styles.legendRow, { top: 5 * 21 + 8 }]}>
              <IconPlus size={11} color={MUTED_GRAY} />
              <Text style={styles.addItemText}> 항목 추가</Text>
            </View>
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
        <Pressable style={abs(955, 994, 130, 26)}>
          <View style={styles.viewAllRow}>
            <Text style={styles.viewAllText}>전체 보기</Text>
            <IconChevronRight size={16} color={Colors.primary} />
          </View>
        </Pressable>

        <View style={[abs(228, 1032, 880, 400), styles.listCard]}>
          {expenseRows.map((row, i) => (
            <ExpenseRow key={row.title} {...row} showDivider={i < expenseRows.length - 1} />
          ))}
        </View>
      </View>
    </ScreenCanvas>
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
