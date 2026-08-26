import { useState } from 'react';
import { Pressable, Text, View, type TextStyle, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

type Props = {
  /** Currently selected date, or null if none picked yet. */
  value: Date | null;
  onChange: (date: Date) => void;
  style?: ViewStyle;
  formatLabel?: (date: Date) => string;
  placeholder?: string;
  /** 'right'면 팝오버가 트리거 오른쪽 끝에 맞춰 왼쪽으로 펼쳐짐 — 좁은 공간(모달 안 등)에서
   * 팝오버가 화면/모달 밖으로 잘려나가는 걸 막을 때 씀. 기본은 기존 그대로 오른쪽으로 펼쳐짐. */
  align?: 'left' | 'right';
  /** 트리거에 찍히는 날짜 글자 스타일 오버라이드 — 폭이 좁은 곳(모달 안 등)에서 기본 글자
   * 크기로는 두 줄로 줄바꿈되면서 지저분해 보일 때 더 작은 크기로 줄이는 용도. */
  textStyle?: TextStyle;
};

const defaultFormat = (d: Date) =>
  `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}(${WEEKDAYS[d.getDay()]})`;

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

/** Small popover calendar. Tap the field to open a month grid; tap a day to
 * pick it and close. No external date-picker library — plain calendar math. */
export function DatePickerField({
  value,
  onChange,
  style,
  formatLabel = defaultFormat,
  placeholder = '날짜 선택',
  align = 'left',
  textStyle,
}: Props) {
  const [open, setOpen] = useState(false);
  const base = value ?? new Date();
  const [viewYear, setViewYear] = useState(base.getFullYear());
  const [viewMonth, setViewMonth] = useState(base.getMonth());

  const openPicker = () => {
    const b = value ?? new Date();
    setViewYear(b.getFullYear());
    setViewMonth(b.getMonth());
    setOpen((v) => !v);
  };

  const changeMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
  };

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const totalDays = daysInMonth(viewYear, viewMonth);
  const cells: (number | null)[] = [...Array(firstWeekday).fill(null), ...Array.from({ length: totalDays }, (_, i) => i + 1)];

  const pick = (day: number) => {
    onChange(new Date(viewYear, viewMonth, day));
    setOpen(false);
  };

  const isSelected = (day: number) =>
    !!value && value.getFullYear() === viewYear && value.getMonth() === viewMonth && value.getDate() === day;

  return (
    <View style={[style, open && styles.wrapperOpen]}>
      <Pressable onPress={openPicker}>
        <Text
          numberOfLines={1}
          style={[value ? styles.valueText : styles.placeholderText, textStyle]}
        >
          {value ? formatLabel(value) : placeholder}
        </Text>
      </Pressable>

      {open && (
        <View style={[styles.popover, align === 'right' ? { left: undefined, right: 0 } : { left: 0 }]}>
          <View style={styles.header}>
            <Pressable onPress={() => changeMonth(-1)} hitSlop={6}>
              <Text style={styles.navArrow}>‹</Text>
            </Pressable>
            <Text style={styles.headerLabel}>
              {viewYear}.{String(viewMonth + 1).padStart(2, '0')}
            </Text>
            <Pressable onPress={() => changeMonth(1)} hitSlop={6}>
              <Text style={styles.navArrow}>›</Text>
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={styles.weekdayLabel}>
                {w}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, i) => (
              <Pressable
                key={i}
                disabled={day === null}
                onPress={() => day && pick(day)}
                style={[styles.cell, day !== null && isSelected(day) && styles.cellSelected]}
              >
                {day !== null && (
                  <Text style={[styles.cellText, isSelected(day) && styles.cellTextSelected]}>{day}</Text>
                )}
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = {
  // When open, lift the whole field (popover included) above later page
  // siblings — zIndex on the popover alone only ranks within this field's
  // own stacking context, so other content could otherwise paint over it.
  wrapperOpen: {
    zIndex: 100,
  },
  valueText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
  },
  placeholderText: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    color: Colors.primaryMuted,
  },
  popover: {
    position: 'absolute' as const,
    top: 26,
    left: 0,
    width: 220,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 6px 18px rgba(0, 31, 97, 0.18)',
    padding: 10,
    zIndex: 30,
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 8,
  },
  headerLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  navArrow: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: Colors.primary,
    paddingHorizontal: 6,
  },
  weekRow: {
    flexDirection: 'row' as const,
  },
  weekdayLabel: {
    width: 200 / 7,
    textAlign: 'center' as const,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.primaryMuted,
  },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    width: 200,
  },
  cell: {
    width: 200 / 7,
    height: 26,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: 13,
  },
  cellSelected: {
    backgroundColor: Colors.primary,
  },
  cellText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.primary,
  },
  cellTextSelected: {
    fontFamily: FontFamily.semiBold,
    color: Colors.white,
  },
};
