import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const CHIP_BORDER = '#BBD1F5';
const CHIP_SELECTED_BG = '#D2E4FF';
const CHIP_SELECTED_BORDER = '#6699E0';
const CHIP_TEXT = '#3B6FD4';
const CAPTION_GRAY = '#A8A8A8';
const SECTION_NUMBER_COLOR = '#7FA6E0';

type SortOption = { icon: string; label: string; caption: string };
const sortOptions: SortOption[] = [
  { icon: '🔥', label: '인기순', caption: '제일 많이 방문한 순' },
  { icon: '🕐', label: '최신순', caption: '최근 추가한 순' },
  { icon: '☆', label: '중요순', caption: '제작된 도안부터' },
];

function SortChip({
  left,
  option,
  selected,
  onPress,
}: {
  left: number;
  option: SortOption;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={[
        abs(left, 105, 70, 70),
        styles.sortChip,
        selected ? { backgroundColor: CHIP_SELECTED_BG, borderColor: CHIP_SELECTED_BORDER } : null,
      ]}
      onPress={onPress}
    >
      <Text style={styles.sortChipIcon}>{option.icon}</Text>
      <Text style={styles.sortChipLabel}>{option.label}</Text>
      <Text style={styles.sortChipCaption}>{option.caption}</Text>
    </Pressable>
  );
}

function OptionChip({
  left,
  top,
  width,
  label,
  selected,
  onPress,
}: {
  left: number;
  top: number;
  width: number;
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={[
        abs(left, top, width, 34),
        styles.optionChip,
        selected ? { backgroundColor: CHIP_SELECTED_BG, borderColor: CHIP_SELECTED_BORDER } : null,
      ]}
      onPress={onPress}
    >
      <Text style={styles.optionChipLabel}>{label}</Text>
    </Pressable>
  );
}

const places = [
  { left: 175, width: 58, label: '도쿄' },
  { left: 241, width: 76, label: '후쿠오카' },
  { left: 325, width: 58, label: '교토' },
  { left: 391, width: 68, label: '오사카' },
];

const durations = [
  { left: 175, width: 68, label: '당일치기' },
  { left: 251, width: 58, label: '1박 2일' },
  { left: 317, width: 58, label: '2박 3일' },
  { left: 383, width: 58, label: '3박 4일' },
];

const DEFAULT_SORT = 0;
const DEFAULT_PLACE = 0;
const DEFAULT_DURATION = 0;

export default function TripTemplateFilterScreen() {
  const router = useRouter();
  const [sortIndex, setSortIndex] = useState(DEFAULT_SORT);
  const [placeIndex, setPlaceIndex] = useState(DEFAULT_PLACE);
  const [durationIndex, setDurationIndex] = useState(DEFAULT_DURATION);

  const handleReset = () => {
    setSortIndex(DEFAULT_SORT);
    setPlaceIndex(DEFAULT_PLACE);
    setDurationIndex(DEFAULT_DURATION);
  };

  return (
    <ModalCard width={558} height={489} onRequestClose={() => router.back()}>
      <Text style={[abs(40, 50, 480, 26), styles.title]}>여행 도안을 더 편하게 찾아보세요</Text>
      <Text style={[abs(40, 79, 480, 18), styles.subtitle]}>원하는 기준으로 정렬하고 필터링해 보세요.</Text>

      {/* 01 정렬 기준 */}
      <Text style={[abs(40, 108, 40, 16), styles.sectionNumber]}>01</Text>
      <Text style={[abs(40, 124, 130, 22), styles.sectionHeading]}>정렬 기준</Text>
      <Text style={[abs(40, 149, 115, 36), styles.sectionCaption]}>정렬할 기준을 선택하세요.</Text>
      {sortOptions.map((opt, i) => (
        <SortChip
          key={opt.label}
          left={175 + i * 76}
          option={opt}
          selected={i === sortIndex}
          onPress={() => setSortIndex(i)}
        />
      ))}

      <View style={[abs(40, 199, 478, 1), styles.divider]} />

      {/* 02 장소 */}
      <Text style={[abs(40, 218, 40, 16), styles.sectionNumber]}>02</Text>
      <Text style={[abs(40, 234, 130, 22), styles.sectionHeading]}>장소</Text>
      <Text style={[abs(40, 259, 115, 54), styles.sectionCaption]}>해당하는 장소의 도안을 찾아보세요</Text>
      {places.map((place, i) => (
        <OptionChip
          key={place.label}
          left={place.left}
          top={222}
          width={place.width}
          label={place.label}
          selected={i === placeIndex}
          onPress={() => setPlaceIndex(i)}
        />
      ))}
      <View style={[abs(505, 230, 20, 20), styles.chevronButton]}>
        <Text style={styles.chevronLabel}>›</Text>
      </View>

      <View style={[abs(40, 289, 478, 1), styles.divider]} />

      {/* 03 일정 */}
      <Text style={[abs(40, 308, 40, 16), styles.sectionNumber]}>03</Text>
      <Text style={[abs(40, 324, 130, 22), styles.sectionHeading]}>일정</Text>
      <Text style={[abs(40, 349, 115, 54), styles.sectionCaption]}>계획하는 일정과 맞는 도안을 찾아보세요</Text>
      {durations.map((duration, i) => (
        <OptionChip
          key={duration.label}
          left={duration.left}
          top={332}
          width={duration.width}
          label={duration.label}
          selected={i === durationIndex}
          onPress={() => setDurationIndex(i)}
        />
      ))}
      <View style={[abs(505, 340, 20, 20), styles.chevronButton]}>
        <Text style={styles.chevronLabel}>›</Text>
      </View>

      <Pressable style={[abs(40, 428, 100, 20)]} onPress={handleReset}>
        <Text style={styles.resetLabel}>↺ 초기화</Text>
      </Pressable>
      <Pressable style={[abs(340, 412, 178, 36), styles.applyButton]} onPress={() => router.back()}>
        <Text style={styles.applyButtonLabel}>적용하기</Text>
      </Pressable>
    </ModalCard>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 19,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.textBody,
  },
  sectionNumber: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: SECTION_NUMBER_COLOR,
  },
  sectionHeading: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: Colors.primary,
  },
  sectionCaption: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.textBody,
    lineHeight: 16,
  },
  divider: {
    backgroundColor: '#E4E4E4',
  },
  sortChip: {
    borderWidth: 1,
    borderColor: CHIP_BORDER,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingTop: 4,
  },
  sortChipIcon: {
    fontSize: 20,
  },
  sortChipLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: CHIP_TEXT,
    marginTop: 4,
  },
  sortChipCaption: {
    fontFamily: FontFamily.regular,
    fontSize: 8,
    color: CAPTION_GRAY,
    marginTop: 2,
  },
  optionChip: {
    borderWidth: 1,
    borderColor: CHIP_BORDER,
    borderRadius: 8,
    backgroundColor: Colors.white,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  optionChipLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: CHIP_TEXT,
  },
  chevronButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: CHIP_BORDER,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  chevronLabel: {
    fontSize: 12,
    color: CHIP_TEXT,
  },
  resetLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#8CA9D8',
  },
  applyButton: {
    backgroundColor: CHIP_SELECTED_BG,
    borderWidth: 1,
    borderColor: CHIP_SELECTED_BORDER,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  applyButtonLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
};
