import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { RadioSelectedIcon } from '@/components/planner/icons';
import { TimelineCard } from '@/components/planner/TimelineCard';
import { Colors, FontFamily } from '@/constants/theme';

// Content-pane inset: Sidebar (313 wide) + Header (96 tall) sit outside this screenshot-matched area.
const PANE_LEFT = 313;
const PANE_TOP = 96;

/** Positions a child using coordinates local to the content pane (as read off the Figma screenshot). */
const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: PANE_LEFT + left,
  top: PANE_TOP + top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const otherDays = [
  { date: '07.12(일)', label: '신주쿠 투어', top: 420 },
  { date: '07.13(월)', label: '아키하바라 & 이케부쿠로', top: 523 },
  { date: '07.14(화)', label: '시부야', top: 626 },
  { date: '07.15(수)', label: '서울 귀국', top: 729 },
];

const timeMarks = [
  { time: '09:00', top: 248 },
  { time: '12:10', top: 379 },
  { time: '13:10', top: 508 },
  { time: '14:30', top: 642 },
  { time: '15:00', top: 772 },
];

export default function TimelineScreen() {
  return (
    <ScreenCanvas width={1655} height={1123}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/planner/timeline" />

      <PlannerTripHeader left={PANE_LEFT} top={PANE_TOP} title="도쿄 여행" dateRange="2026.07.11 - 2026.07.15" />

      {/* 여행 요약 panel */}
      <View style={[c(163, 205, 215, 745), styles.summaryPanel]}>
        <Text style={[c(200, 222, 140, 24), styles.summaryTitle]}>여행 요약</Text>
        <View style={[c(163, 255, 215, 1), { backgroundColor: Colors.primaryMuted }]} />

        <View style={[c(203, 282, 134, 70), styles.selectedDayCard]}>
          <Text style={[c(215, 293, 100, 20), styles.dayDate]}>07.11(토)</Text>
          <Text style={[c(215, 318, 110, 20), styles.dayLabel]}>인천 → 도쿄</Text>
          <View style={c(315, 300, 16, 16)}>
            <RadioSelectedIcon size={16} />
          </View>
        </View>

        {otherDays.map((d) => (
          <View key={d.date}>
            <Text style={[c(203, d.top, 160, 20), styles.dayDate]}>{d.date}</Text>
            <Text style={[c(203, d.top + 29, 180, 20), styles.dayLabel]}>{d.label}</Text>
          </View>
        ))}

        <Pressable style={[c(203, 795, 132, 33), styles.addDayButton]}>
          <Text style={styles.addDayLabel}>+ 일정 추가</Text>
        </Pressable>

        <Text style={[c(163, 875, 215, 20), styles.budgetLabel]}>총 여행 예산 :</Text>
        <Text style={[c(163, 897, 215, 26), styles.budgetValue]}>₩ 1,586,000</Text>
      </View>

      {/* Day pill */}
      <View style={[c(545, 192, 180, 24), styles.dayPill]}>
        <Text style={styles.dayPillText}>07.11(토)   인천 → 도쿄</Text>
      </View>

      {/* Vertical timeline rail */}
      <View style={[c(495, 245, 1, 635), { backgroundColor: Colors.primaryMuted }]} />
      {timeMarks.map((m) => (
        <View key={m.time}>
          <Text style={[c(446, m.top, 40, 20), styles.timeLabel]}>{m.time}</Text>
          <View style={[c(490, m.top + 4, 10, 10), styles.timeDot]} />
        </View>
      ))}

      <TimelineCard
        style={c(558, 250, 695)}
        height={104}
        photoColor={Colors.placeholder}
        tag="교통"
        reserved
        title="인천 공항 → 나리타 공항"
        location="인천 공항 1터미널"
        duration="2시간 30분"
        price="463,000"
      />
      <TimelineCard
        style={c(558, 380, 695)}
        height={104}
        photoColor={Colors.placeholder}
        tag="교통"
        reserved
        title="나리타 공항 스카이라이너 → 도쿄역"
        location="나리타 공항"
        duration="45분"
        price="23,000"
      />
      <TimelineCard
        style={c(558, 508, 695)}
        height={104}
        photoColor={Colors.placeholder}
        tag="식당"
        title="로쿠린샤 도쿄역점"
        location="도쿄역"
        duration="1시간"
        price="1,000"
        currency="¥"
      />
      <TimelineCard
        style={c(558, 638, 695)}
        height={90}
        photoColor={Colors.placeholder}
        tag="숙소"
        title="호텔 몬토레 라 스루 긴자"
        location="도쿄도 주오구 긴자"
        price="103,000"
      />
      <TimelineCard
        style={c(558, 760, 695)}
        height={68}
        photoColor={Colors.placeholder}
        title="도쿄역 긴자 투어"
        location="도쿄역"
      />

      <Pressable style={[c(545, 878, 135, 33), styles.addDayButton]}>
        <Text style={styles.addDayLabel}>+ 일정 추가</Text>
      </Pressable>

      <Text style={[c(900, 903, 350, 24), styles.expenseText]}>예상 지출 금액 : ₩ 586,000</Text>
      <Text style={[c(1150, 928, 103, 20), styles.expenseText]}>¥ 1,000</Text>
    </ScreenCanvas>
  );
}

const styles = {
  summaryPanel: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    boxShadow: '0px 2px 12px rgba(0, 31, 97, 0.08)',
  },
  summaryTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
  },
  selectedDayCard: {
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: '#EAF2FF',
  },
  dayDate: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
  dayLabel: {
    fontFamily: FontFamily.light,
    fontSize: 14,
    color: Colors.primary,
  },
  addDayButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  addDayLabel: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primary,
  },
  budgetLabel: {
    fontFamily: FontFamily.light,
    fontSize: 14,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  budgetValue: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  dayPill: {
    backgroundColor: '#EAF2FF',
    borderRadius: 12,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  dayPillText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.primary,
  },
  timeLabel: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primaryMuted,
    textAlign: 'right' as const,
  },
  timeDot: {
    borderRadius: 5,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  expenseText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
    textAlign: 'right' as const,
  },
};
