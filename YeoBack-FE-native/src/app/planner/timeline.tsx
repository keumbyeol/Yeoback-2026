import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { RadioSelectedIcon } from '@/components/planner/icons';
import { TimelineCard, type TimelineTag } from '@/components/planner/TimelineCard';
import { Colors, FontFamily } from '@/constants/theme';
import { usePersistedState } from '@/hooks/usePersistedState';

const TAGS: TimelineTag[] = ['교통', '식당', '숙소'];

/** Positions a child using coordinates local to the content pane (as read off the Figma screenshot). */
const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

type DayEntry = { date: string; label: string };

const initialDays: DayEntry[] = [
  { date: '07.11(토)', label: '인천 → 도쿄' },
  { date: '07.12(일)', label: '신주쿠 투어' },
  { date: '07.13(월)', label: '아키하바라 & 이케부쿠로' },
  { date: '07.14(화)', label: '시부야' },
  { date: '07.15(수)', label: '서울 귀국' },
];

/** Rows 0 and 1..N use different vertical rhythm in the Figma design (the
 * selected/boxed first row is taller) — this reproduces that for the
 * original 5 days and keeps extending it consistently for any added later. */
const dayTop = (i: number) => (i === 0 ? 282 : 420 + (i - 1) * 103);

type ScheduleItem = {
  tag?: TimelineTag;
  reserved?: boolean;
  title: string;
  location?: string;
  duration?: string;
  price?: string;
  currency?: string;
  height: number;
};

const initialSchedule: Record<number, ScheduleItem[]> = {
  0: [
    {
      height: 104,
      tag: '교통',
      reserved: true,
      title: '인천 공항 → 나리타 공항',
      location: '인천 공항 1터미널',
      duration: '2시간 30분',
      price: '463,000',
    },
    {
      height: 104,
      tag: '교통',
      reserved: true,
      title: '나리타 공항 스카이라이너 → 도쿄역',
      location: '나리타 공항',
      duration: '45분',
      price: '23,000',
    },
    {
      height: 104,
      tag: '식당',
      title: '로쿠린샤 도쿄역점',
      location: '도쿄역',
      duration: '1시간',
      price: '1,000',
      currency: '¥',
    },
    {
      height: 90,
      tag: '숙소',
      title: '호텔 몬토레 라 스루 긴자',
      location: '도쿄도 주오구 긴자',
      price: '103,000',
    },
    { height: 68, title: '도쿄역 긴자 투어', location: '도쿄역' },
  ],
};

const CARD_GAP = 26;

export default function TimelineScreen() {
  // 실제 저장 API가 생기기 전까지는 브라우저 로컬에 저장 — 새로고침/다른 페이지 이동해도 유지됨
  const [days, setDays] = usePersistedState<DayEntry[]>('planner-timeline-days-도쿄여행', initialDays);
  const [selectedDay, setSelectedDay] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [scheduleByDay, setScheduleByDay] = usePersistedState<Record<number, ScheduleItem[]>>(
    'planner-timeline-schedule-도쿄여행',
    initialSchedule
  );

  const addDay = () => {
    const nextIndex = days.length;
    setDays((prev) => [...prev, { date: `여행 ${nextIndex + 1}일차`, label: '새로운 일정' }]);
    setScheduleByDay((prev) => ({ ...prev, [nextIndex]: [] }));
    setSelectedDay(nextIndex);
  };

  // 일정 추가/수정 패널
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // null=닫힘, -1=새 일정, 0+=기존 항목 인덱스
  const [form, setForm] = useState<{ title: string; location: string; duration: string; price: string; tag?: TimelineTag }>({
    title: '',
    location: '',
    duration: '',
    price: '',
    tag: undefined,
  });

  const openNewItemForm = () => {
    setForm({ title: '', location: '', duration: '', price: '', tag: undefined });
    setEditingIndex(-1);
  };

  const openEditItemForm = (index: number) => {
    const item = (scheduleByDay[selectedDay] ?? [])[index];
    setForm({
      title: item.title,
      location: item.location ?? '',
      duration: item.duration ?? '',
      price: item.price ?? '',
      tag: item.tag,
    });
    setEditingIndex(index);
  };

  const saveForm = () => {
    if (!form.title.trim()) return;
    const newItem: ScheduleItem = {
      height: 90,
      tag: form.tag,
      title: form.title.trim(),
      location: form.location.trim() || undefined,
      duration: form.duration.trim() || undefined,
      price: form.price.trim() || undefined,
    };
    setScheduleByDay((prev) => {
      const list = [...(prev[selectedDay] ?? [])];
      if (editingIndex === -1) {
        list.push(newItem);
      } else if (editingIndex !== null) {
        list[editingIndex] = { ...list[editingIndex], ...newItem };
      }
      return { ...prev, [selectedDay]: list };
    });
    setEditingIndex(null);
  };

  const deleteItem = () => {
    if (editingIndex === null || editingIndex === -1) return;
    setScheduleByDay((prev) => {
      const list = [...(prev[selectedDay] ?? [])];
      list.splice(editingIndex, 1);
      return { ...prev, [selectedDay]: list };
    });
    setEditingIndex(null);
  };

  const currentSchedule = scheduleByDay[selectedDay] ?? [];
  let scheduleTop = 250;
  const positionedSchedule = currentSchedule.map((item) => {
    const top = scheduleTop;
    scheduleTop += item.height + CARD_GAP;
    return { ...item, top };
  });
  const addScheduleButtonTop = Math.max(scheduleTop, 878);

  return (
    <AppShell activeRoute="/planner/timeline" contentWidth={1343} contentHeight={Math.max(1027, addScheduleButtonTop + 150)}>
      <PlannerTripHeader left={0} top={0} title="도쿄 여행" dateRange="2026.07.11 - 2026.07.15" />

      {/* 여행 요약 toggle — 숨겨두면 타임라인이랑 겹쳐 복잡해 보이던 문제 해결 */}
      <Pressable onPress={() => setSummaryOpen((v) => !v)} style={[c(163, 199, 100, 28), styles.summaryToggle]}>
        <Text style={styles.summaryToggleText}>{summaryOpen ? '요약 닫기 ▲' : '요약 보기 ▼'}</Text>
      </Pressable>

      {/* 여행 요약 panel */}
      {summaryOpen && (
        <View style={[c(163, 235, 215, days.length * 90 + 260), styles.summaryPanel]}>
          <Text style={[c(200, 17, 140, 24), styles.summaryTitle]}>여행 요약</Text>
          <View style={[c(163 - 163, 50, 215, 1), { backgroundColor: Colors.primaryMuted }]} />

          {days.map((d, i) => {
            const isSelected = i === selectedDay;
            const localTop = 63 + i * 90;
            return (
              <Pressable
                key={`${d.date}-${i}`}
                onPress={() => setSelectedDay(i)}
                style={isSelected ? [c(40, localTop, 134, 70), styles.selectedDayCard] : undefined}
              >
                <Text style={isSelected ? [c(52, localTop + 11, 100, 20), styles.dayDate] : [c(40, localTop, 160, 20), styles.dayDate]}>
                  {d.date}
                </Text>
                <Text
                  style={
                    isSelected
                      ? [c(52, localTop + 36, 110, 20), styles.dayLabel]
                      : [c(40, localTop + 29, 180, 20), styles.dayLabel]
                  }
                >
                  {d.label}
                </Text>
                {isSelected && (
                  <View style={c(152, localTop + 18, 16, 16)}>
                    <RadioSelectedIcon size={16} />
                  </View>
                )}
              </Pressable>
            );
          })}

          <Pressable style={[c(40, 63 + days.length * 90 + 10, 132, 33), styles.addDayButton]} onPress={addDay}>
            <Text style={styles.addDayLabel}>+ 일정 추가</Text>
          </Pressable>

          <Text style={[c(0, 63 + days.length * 90 + 60, 215, 20), styles.budgetLabel]}>총 여행 예산 :</Text>
          <Text style={[c(0, 63 + days.length * 90 + 82, 215, 26), styles.budgetValue]}>₩ 1,586,000</Text>
        </View>
      )}

      {/* Day pill */}
      <View style={[c(545, 192, 180, 24), styles.dayPill]}>
        <Text style={styles.dayPillText}>
          {days[selectedDay].date}   {days[selectedDay].label}
        </Text>
      </View>

      {/* Vertical timeline rail */}
      <View style={[c(495, 245, 1, Math.max(635, scheduleTop - 245)), { backgroundColor: Colors.primaryMuted }]} />

      {positionedSchedule.length === 0 && (
        <Text style={[c(558, 260, 400, 24), styles.emptyLabel]}>이 날의 일정이 아직 없어요</Text>
      )}

      {positionedSchedule.map((item, i) => (
        <View key={i}>
          <View style={[c(490, item.top + 4, 10, 10), styles.timeDot]} />
          <TimelineCard
            style={c(558, item.top, 695)}
            height={item.height}
            photoColor={Colors.placeholder}
            tag={item.tag}
            reserved={item.reserved}
            title={item.title}
            location={item.location}
            duration={item.duration}
            price={item.price}
            currency={item.currency}
            onMorePress={() => openEditItemForm(i)}
          />
        </View>
      ))}

      <Pressable style={[c(545, addScheduleButtonTop, 135, 33), styles.addDayButton]} onPress={openNewItemForm}>
        <Text style={styles.addDayLabel}>+ 일정 추가</Text>
      </Pressable>

      <Text style={[c(900, addScheduleButtonTop + 25, 350, 24), styles.expenseText]}>예상 지출 금액 : ₩ 586,000</Text>
      <Text style={[c(1150, addScheduleButtonTop + 50, 103, 20), styles.expenseText]}>¥ 1,000</Text>

      {editingIndex !== null && (
        <>
          <Pressable style={styles.editBackdrop} onPress={() => setEditingIndex(null)} />
          <View style={styles.editPanel}>
            <Text style={styles.editTitle}>{editingIndex === -1 ? '일정 추가' : '일정 수정'}</Text>

            <Text style={styles.editLabel}>제목</Text>
            <TextInput
              value={form.title}
              onChangeText={(v) => setForm((f) => ({ ...f, title: v }))}
              placeholder="예: 도쿄역 라멘 맛집"
              placeholderTextColor={Colors.primaryMuted}
              style={styles.editInput}
            />

            <Text style={styles.editLabel}>장소</Text>
            <TextInput
              value={form.location}
              onChangeText={(v) => setForm((f) => ({ ...f, location: v }))}
              placeholder="예: 도쿄역"
              placeholderTextColor={Colors.primaryMuted}
              style={styles.editInput}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.editLabel}>소요 시간</Text>
                <TextInput
                  value={form.duration}
                  onChangeText={(v) => setForm((f) => ({ ...f, duration: v }))}
                  placeholder="예: 1시간"
                  placeholderTextColor={Colors.primaryMuted}
                  style={styles.editInput}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.editLabel}>가격</Text>
                <TextInput
                  value={form.price}
                  onChangeText={(v) => setForm((f) => ({ ...f, price: v }))}
                  placeholder="예: 1,000"
                  placeholderTextColor={Colors.primaryMuted}
                  style={styles.editInput}
                />
              </View>
            </View>

            <Text style={styles.editLabel}>태그</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {TAGS.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => setForm((f) => ({ ...f, tag: f.tag === tag ? undefined : tag }))}
                  style={[styles.tagChip, form.tag === tag && styles.tagChipSelected]}
                >
                  <Text style={[styles.tagChipText, form.tag === tag && styles.tagChipTextSelected]}>{tag}</Text>
                </Pressable>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
              {editingIndex !== -1 && (
                <Pressable style={styles.deleteButton} onPress={deleteItem}>
                  <Text style={styles.deleteButtonText}>삭제</Text>
                </Pressable>
              )}
              <Pressable style={styles.cancelButton} onPress={() => setEditingIndex(null)}>
                <Text style={styles.cancelButtonText}>취소</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={saveForm}>
                <Text style={styles.saveButtonText}>저장</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
    </AppShell>
  );
}

const styles = {
  summaryToggle: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: '#EAF2FF',
  },
  summaryToggleText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.primary,
  },
  summaryPanel: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    boxShadow: '0px 2px 12px rgba(0, 31, 97, 0.08)',
    zIndex: 5,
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
  emptyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  expenseText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
    textAlign: 'right' as const,
  },
  editBackdrop: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 31, 97, 0.3)',
    zIndex: 40,
  },
  editPanel: {
    position: 'absolute' as const,
    top: 200,
    left: 471,
    width: 400,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    boxShadow: '0px 12px 30px rgba(0, 31, 97, 0.25)',
    zIndex: 41,
  },
  editTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
    marginBottom: 14,
  },
  editLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
    marginTop: 10,
    marginBottom: 4,
  },
  editInput: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    borderRadius: 8,
    height: 36,
    paddingHorizontal: 10,
    outlineStyle: 'none' as any,
  },
  tagChip: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    paddingHorizontal: 12,
    height: 28,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  tagChipSelected: {
    backgroundColor: '#EAF2FF',
    borderColor: Colors.primary,
  },
  tagChipText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
  tagChipTextSelected: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  saveButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F0F2F6',
    borderRadius: 8,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  cancelButtonText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FDECEC',
    borderRadius: 8,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  deleteButtonText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#C0392B',
  },
};
