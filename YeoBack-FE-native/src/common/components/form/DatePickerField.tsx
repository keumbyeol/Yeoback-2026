
import { useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  View,
  useWindowDimensions,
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
  textStyle,
}: Props) {
  const [open, setOpen] = useState(false);
  const { width } = useWindowDimensions();

  const initialDate = value ?? new Date();

  const [viewYear, setViewYear] = useState(
    initialDate.getFullYear(),
  );
  const [viewMonth, setViewMonth] = useState(
    initialDate.getMonth(),
  );

  const openPicker = () => {
    const date = value ?? new Date();

    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
    setOpen(true);
  };

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);

    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const firstWeekday = new Date(
    viewYear,
    viewMonth,
    1,
  ).getDay();

  const totalDays = daysInMonth(viewYear, viewMonth);

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from(
      { length: totalDays },
      (_, index) => index + 1,
    ),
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

  const calendarWidth = Math.min(320, width - 48);
  const cellWidth = (calendarWidth - 32) / 7;

  return (
    <View style={style}>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel={placeholder}
        className="min-h-[38px] justify-center"
      >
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

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View className="flex-1 items-center justify-center px-4">
          <Pressable
            onPress={() => setOpen(false)}
            className="absolute inset-0 bg-black/30"
            accessibilityRole="button"
            accessibilityLabel="달력 닫기"
          />

          <View
            className="rounded-2xl border border-[#DCE5F0] bg-white p-4"
            style={{
              width: calendarWidth,
              maxWidth: '100%',
              elevation: 12,
              boxShadow:
                '0px 12px 32px rgba(20, 45, 80, 0.18)',
            }}
          >
            <View className="mb-5 flex-row items-center justify-between">
              <Pressable
                onPress={() => changeMonth(-1)}
                hitSlop={10}
                className="h-9 w-9 items-center justify-center rounded-lg active:bg-[#EAF2FF]"
              >
                <Text className="font-pretendard-bold text-[24px] text-primary">
                  ‹
                </Text>
              </Pressable>

              <Text className="font-pretendard-semibold text-[16px] text-primary">
                {viewYear}년 {viewMonth + 1}월
              </Text>

              <Pressable
                onPress={() => changeMonth(1)}
                hitSlop={10}
                className="h-9 w-9 items-center justify-center rounded-lg active:bg-[#EAF2FF]"
              >
                <Text className="font-pretendard-bold text-[24px] text-primary">
                  ›
                </Text>
              </Pressable>
            </View>

            <View className="flex-row">
              {WEEKDAYS.map((weekday, index) => (
                <View
                  key={weekday}
                  style={{ width: cellWidth }}
                  className="h-8 items-center justify-center"
                >
                  <Text
                    className="font-pretendard-medium text-[12px]"
                    style={{
                      color:
                        index === 0
                          ? '#E57373'
                          : index === 6
                            ? '#6A9DD2'
                            : '#60748A',
                    }}
                  >
                    {weekday}
                  </Text>
                </View>
              ))}
            </View>

            <View className="flex-row flex-wrap">
              {cells.map((day, index) => {
                const selected =
                  day !== null && isSelected(day);

                return (
                  <View
                    key={`${viewYear}-${viewMonth}-${index}`}
                    style={{ width: cellWidth }}
                    className="h-9 items-center justify-center"
                  >
                    <Pressable
                      disabled={day === null}
                      onPress={() => {
                        if (day !== null) {
                          pick(day);
                        }
                      }}
                      className={`h-8 w-8 items-center justify-center rounded-full ${
                        selected ? 'bg-primary' : ''
                      }`}
                    >
                      {day !== null && (
                        <Text
                          className={
                            selected
                              ? 'font-pretendard-semibold text-[12px] text-white'
                              : 'font-pretendard text-[12px] text-primary'
                          }
                        >
                          {day}
                        </Text>
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>

            <View className="mt-4 flex-row justify-end">
              <Pressable
                onPress={() => setOpen(false)}
                className="rounded-lg px-4 py-2 active:bg-[#EEF2F7]"
              >
                <Text className="font-pretendard-medium text-[13px] text-[#60748A]">
                  닫기
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
