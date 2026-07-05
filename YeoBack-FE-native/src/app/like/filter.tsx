import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ModalCard } from '@/components/common/ModalCard';
import { RefreshIcon } from '@/components/common/SharedIcons';
import { ChevronRightIcon, ClockRefreshIcon, FlameIcon, LocationPinIcon } from '@/components/like/icons';
import { FilterOptionTile } from '@/components/like/FilterOptionTile';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const sortOptions = [
  { icon: FlameIcon, label: '인기순', caption: '많이 방문한 순' },
  { icon: ClockRefreshIcon, label: '추가한 순', caption: '최근 추가한 순' },
  { icon: LocationPinIcon, label: '거리순', caption: '내 위치 기준' },
];

const categories = ['관광지', '식당', '숙소'];

const subcategories = [
  { label: '자연', caption: 'Nature' },
  { label: '문화', caption: 'Culture' },
  { label: '역사', caption: 'History' },
  { label: '쇼핑', caption: 'Shopping' },
];

/** Filter popover for the main 찜 page — modal, 558x489 (re:Like Filter, node 226:764). */
export default function LikeFilterScreen() {
  const router = useRouter();
  const [category, setCategory] = useState(0);
  const [subcategory, setSubcategory] = useState(0);

  return (
    <ModalCard width={558} height={489} onRequestClose={() => router.back()}>
      <Text style={[abs(40, 50, 480, 26), styles.title]}>찜한 내용을 더 편하게 찾아보세요</Text>
      <Text style={[abs(40, 79, 480, 18), styles.subtitle]}>원하는 기준으로 정렬하고 필터링해 보세요.</Text>

      {/* 01 정렬 기준 */}
      <Text style={[abs(40, 108, 40, 16), styles.stepNumber]}>01</Text>
      <Text style={[abs(40, 124, 130, 22), styles.sectionLabel]}>정렬 기준</Text>
      <Text style={[abs(40, 149, 120, 36), styles.sectionDesc]}>정렬할 기준을{'\n'}선택하세요.</Text>
      {sortOptions.map((opt, i) => (
        <FilterOptionTile
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          caption={opt.caption}
          width={70}
          height={70}
          style={abs(175 + i * 76, 105)}
        />
      ))}

      <View style={[abs(40, 199, 478, 1), styles.divider]} />

      {/* 02 카테고리 */}
      <Text style={[abs(40, 218, 40, 16), styles.stepNumber]}>02</Text>
      <Text style={[abs(40, 234, 130, 22), styles.sectionLabel]}>카테고리</Text>
      <Text style={[abs(40, 259, 120, 54), styles.sectionDesc]}>검색할 주제를{'\n'}선택해 보세요{'\n'}(다중 선택 가능)</Text>
      {categories.map((label, i) => (
        <FilterOptionTile
          key={label}
          label={label}
          selected={i === category}
          width={70}
          height={36}
          onPress={() => setCategory(i)}
          style={abs(175 + i * 78, 222)}
        />
      ))}

      <View style={[abs(40, 289, 478, 1), styles.divider]} />

      {/* 03 세부 카테고리 */}
      <Text style={[abs(40, 308, 40, 16), styles.stepNumber]}>03</Text>
      <Text style={[abs(40, 324, 90, 46), styles.sectionLabel]}>{'세부\n카테고리'}</Text>
      <Text style={[abs(40, 372, 120, 34), styles.sectionDesc]}>더 자세히 테마를{'\n'}선택해 보세요</Text>
      {subcategories.map((opt, i) => (
        <FilterOptionTile
          key={opt.label}
          label={opt.label}
          caption={opt.caption}
          selected={i === subcategory}
          width={64}
          height={40}
          onPress={() => setSubcategory(i)}
          style={abs(175 + i * 70, 332)}
        />
      ))}
      <View style={[abs(465, 340, 20, 24), styles.chevronButton]}>
        <ChevronRightIcon size={14} color={Colors.primary} />
      </View>

      <Pressable style={[abs(40, 428, 100, 20), styles.resetRow]}>
        <RefreshIcon size={13} color={Colors.primary} />
        <Text style={styles.resetLabel}>초기화</Text>
      </Pressable>

      <AuthButton
        label="적용하기"
        variant="filled"
        onPress={() => router.back()}
        style={{ ...abs(340, 412, 178, 36), borderRadius: 10 }}
      />
    </ModalCard>
  );
}

const styles = {
  title: { fontFamily: FontFamily.semiBold, fontSize: 19, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.textBody },
  stepNumber: { fontFamily: FontFamily.semiBold, fontSize: 11, color: '#7FA6E0' },
  sectionLabel: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.primary },
  sectionDesc: { fontFamily: FontFamily.regular, fontSize: 11, color: Colors.textBody, lineHeight: 16 },
  divider: { backgroundColor: '#E4E4E4' },
  resetRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 4 },
  resetLabel: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.primary },
  chevronButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBD1F5',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
};
