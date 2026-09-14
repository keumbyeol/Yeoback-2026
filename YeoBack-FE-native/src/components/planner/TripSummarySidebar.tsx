import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

export type DaySummaryEntry = {
  date: string;
  label: string;
  summary?: string;
};

type Props = {
  days: DaySummaryEntry[];
  selectedDay: number;
  onSelectDay: (index: number) => void;
  totalBudget?: number | null;
};

/** 일자 한 줄의 높이. 타임라인 카드 높이와 맞출 필요는 없어서, 읽기 좋은 정도로만 확보 */
const DAY_ROW_HEIGHT = 64;

/** 타임라인 페이지 왼쪽의 "여행 요약" 패널. 일자 리스트 + 총 예산을 보여준다. */
export function TripSummarySidebar({ days, selectedDay, onSelectDay, totalBudget }: Props) {
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>여행 요약</Text>

      <View style={styles.list}>
        {days.map((d, i) => (
          <Pressable key={`${d.date}-${i}`} onPress={() => onSelectDay(i)} style={styles.dayItem}>
            <View style={[styles.dot, i === selectedDay && styles.dotActive]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.dayDate, i === selectedDay && styles.dayDateActive]} numberOfLines={1}>
                {d.date || d.label}
              </Text>
              <Text style={styles.daySummary} numberOfLines={1}>
                {d.summary || '일정 없음'}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {totalBudget != null && (
        <View style={styles.budgetBlock}>
          <Text style={styles.budgetLabel}>총 여행 예산 :</Text>
          <Text style={styles.budgetValue}>₩ {totalBudget.toLocaleString()}</Text>
        </View>
      )}
    </View>
  );
}

const styles = {
  panel: {
    width: 240,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    boxShadow: '0px 2px 10px rgba(0, 31, 97, 0.08)',
    gap: 14,
    alignSelf: 'flex-start' as const,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    color: Colors.primary,
  },
  list: {
    gap: 2,
  },
  dayItem: {
    flexDirection: 'row' as const,
    gap: 10,
    alignItems: 'center' as const,
    minHeight: DAY_ROW_HEIGHT,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F4F8',
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: Colors.primaryMuted,
  },
  dotActive: {
    backgroundColor: Colors.primary,
  },
  dayDate: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  dayDateActive: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  daySummary: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
    marginTop: 3,
  },
  budgetBlock: {
    borderTopWidth: 1,
    borderTopColor: '#EEF1F6',
    paddingTop: 14,
    gap: 4,
  },
  budgetLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
  budgetValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 19,
    color: Colors.primary,
  },
};