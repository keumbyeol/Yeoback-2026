import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { FilterCategoryChip } from '@/components/search/FilterCategoryChip';
import { FilterSortOption } from '@/components/search/FilterSortOption';
import { ModalCard } from '@/components/common/ModalCard';
import { ModalCloseButton } from '@/components/search/ModalCloseButton';
import { ChevronRightIcon, ClockIcon, PinIcon, RefreshIcon } from '@/components/common/SharedIcons';
import { FireIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const sortOptions = [
  { icon: FireIcon, label: '인기순', caption: '현재 설정된 순', active: true },
  { icon: ClockIcon, label: '최신순', caption: '최신순 정렬 중' },
  { icon: PinIcon, label: '거리순', caption: '내 위치 기준' },
];

const categories = [
  { label: '자연', caption: 'Nature', active: true },
  { label: '문화', caption: 'Culture' },
  { label: '역사', caption: 'History' },
  { label: '쇼핑', caption: 'Shopping' },
];

export default function AttractionsFilterScreen() {
  const router = useRouter();

  return (
    <ModalCard width={558} height={489} onRequestClose={() => router.back()}>
      <ModalCloseButton onPress={() => router.back()} style={abs(518, 24)} />

      <Text style={[abs(32, 40, 380, 28), styles.title]}>여행지를 더 편하게 찾아보세요</Text>
      <Text style={[abs(32, 70, 420, 20), styles.subtitle]}>원하는 기준으로 정렬하고 필터링해 보세요.</Text>

      <Text style={[abs(32, 118, 30, 20), styles.stepNumber]}>01</Text>
      <Text style={[abs(32, 136, 160, 24), styles.sectionLabel]}>정렬 기준</Text>
      <Text style={[abs(32, 160, 90, 34), styles.sectionDesc]}>정렬할 기준을{'\n'}선택하세요.</Text>

      {sortOptions.map((opt, i) => (
        <FilterSortOption
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          caption={opt.caption}
          active={opt.active}
          style={abs(192 + i * 80, 118)}
        />
      ))}

      <View style={[abs(32, 198, 494, 1), { backgroundColor: '#E5E9EF' }]} />

      <Text style={[abs(32, 214, 30, 20), styles.stepNumber]}>02</Text>
      <Text style={[abs(32, 232, 160, 24), styles.sectionLabel]}>카테고리</Text>
      <Text style={[abs(32, 256, 90, 46), styles.sectionDesc]}>관심 있는 테마를{'\n'}선택해 보세요{'\n'}(다중 선택 가능)</Text>

      {categories.map((cat, i) => (
        <FilterCategoryChip
          key={cat.label}
          label={cat.label}
          caption={cat.caption}
          active={cat.active}
          style={abs(192 + i * 78, 220)}
        />
      ))}
      <View style={abs(500, 238, 16, 16)}>
        <ChevronRightIcon size={16} color={Colors.primaryMuted} />
      </View>

      <View style={[abs(32, 300, 494, 1), { backgroundColor: '#E5E9EF' }]} />

      <Text style={[abs(32, 320, 30, 20), styles.stepNumber]}>03</Text>
      <Text style={[abs(32, 338, 160, 24), styles.sectionLabel]}>금액</Text>
      <Text style={[abs(32, 362, 130, 20), styles.sectionDesc]}>이용료를 설정해 주세요</Text>

      <View style={[abs(196, 346, 14, 14), { borderWidth: 1, borderColor: Colors.primaryMuted, borderRadius: 3 }]} />
      <Text style={[abs(214, 344, 40, 18), styles.freeLabel]}>무료</Text>

      <View style={[abs(270, 335, 90, 28), styles.amountBox]}>
        <Text style={styles.amountPlaceholder}>최소 원</Text>
      </View>
      <Text style={[abs(366, 341, 16, 16), styles.tilde]}>~</Text>
      <View style={[abs(380, 335, 90, 28), styles.amountBox]}>
        <Text style={styles.amountPlaceholder}>최대 원</Text>
      </View>

      <Pressable style={[abs(32, 425, 90, 22), { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
        <RefreshIcon size={13} color={Colors.primary} />
        <Text style={styles.resetLabel}>초기화</Text>
      </Pressable>

      <AuthButton
        label="적용하기"
        variant="filled"
        onPress={() => router.back()}
        style={{ ...abs(350, 418, 176, 36), borderRadius: 10 }}
      />
    </ModalCard>
  );
}

const styles = {
  title: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' },
  stepNumber: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.primary },
  sectionLabel: { fontFamily: FontFamily.semiBold, fontSize: 17, color: Colors.primary },
  sectionDesc: { fontFamily: FontFamily.regular, fontSize: 11, color: '#8A8A8A', lineHeight: 15 },
  freeLabel: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.primary },
  amountBox: {
    borderWidth: 1,
    borderColor: '#D8E0EC',
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: Colors.white,
  },
  amountPlaceholder: { fontFamily: FontFamily.regular, fontSize: 13, color: '#B7C2D4' },
  tilde: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A', textAlign: 'center' as const },
  resetLabel: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.primary },
};
