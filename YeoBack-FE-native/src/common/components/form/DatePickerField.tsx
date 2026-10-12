
import { useState } from 'react';
import {
  Pressable,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

type Props = {
  value: Date | null;
  onChange: (date: Date) => void;
  style?: ViewStyle;
  formatLabel?: (date: Date) => string;
  placeholder?: string;
  align?: 'left' | 'right';
  textStyle?: TextStyle;
};

const defaultFormat = (d: Date) =>
  `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}(${WEEKDAYS[d.getDay()]})`;

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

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

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  const pick = (day: number) => {
    onChange(new Date(viewYear, viewMonth, day));
    setOpen(false);
  };

  const isSelected = (day: number) =>
    !!value &&
    value.getFullYear() === viewYear &&
    value.getMonth() === viewMonth &&
    value.getDate() === day;

  return (
    <View
      className={open ? 'relative z-[100]' : 'relative'}
      style={style}
    >
      <Pressable onPress={openPicker}>
        <Text
          numberOfLines={1}
          className={
            value
              ? 'font-pretendard-semibold text-[16px] text-primary'
              : 'font-pretendard-regular text-[16px] text-primary-muted'
          }
          style={textStyle}
        >
          {value ? formatLabel(value) : placeholder}
        </Text>
      </Pressable>

      {open && (
        <View
          className="absolute top-[26px] z-[30] w-[220px] rounded-[10px] border border-primary-muted bg-white p-[10px] shadow-lg"
          style={{
            ...(align === 'right' ? { right: 0 } : { left: 0 }),
            boxShadow: '0px 6px 18px rgba(0, 31, 97, 0.18)',
          }}
        >
          <View className="mb-2 flex-row items-center justify-between">
            <Pressable onPress={() => changeMonth(-1)} hitSlop={6}>
              <Text className="px-[6px] font-pretendard-bold text-[16px] text-primary">
                ‹
              </Text>
            </Pressable>

            <Text className="font-pretendard-semibold text-[13px] text-primary">
              {viewYear}.{String(viewMonth + 1).padStart(2, '0')}
            </Text>

            <Pressable onPress={() => changeMonth(1)} hitSlop={6}>
              <Text className="px-[6px] font-pretendard-bold text-[16px] text-primary">
                ›
              </Text>
            </Pressable>
          </View>

          <View className="flex-row">
            {WEEKDAYS.map((weekday) => (
              <Text
                key={weekday}
                className="text-center font-pretendard-regular text-[11px] text-primary-muted"
                style={{ width: 200 / 7 }}
              >
                {weekday}
              </Text>
            ))}
          </View>

          <View className="w-[200px] flex-row flex-wrap">
            {cells.map((day, index) => {
              const selected = day !== null && isSelected(day);

              return (
                <Pressable
                  key={index}
                  disabled={day === null}
                  onPress={() => {
                    if (day !== null) pick(day);
                  }}
                  className={`h-[26px] items-center justify-center rounded-[13px] ${
                    selected ? 'bg-primary' : ''
                  }`}
                  style={{ width: 200 / 7 }}
                >
                  {day !== null && (
                    <Text
                      className={
                        selected
                          ? 'font-pretendard-semibold text-[12px] text-white'
                          : 'font-pretendard-regular text-[12px] text-primary'
                      }
                    >
                      {day}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}
