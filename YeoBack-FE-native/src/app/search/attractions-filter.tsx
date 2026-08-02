import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ModalCard } from '@/components/common/ModalCard';
import { ModalCloseButton } from '@/components/search/ModalCloseButton';
import { ChevronRightIcon, ClockIcon, PinIcon, RefreshIcon } from '@/components/common/SharedIcons';
import { FireIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

type IconComponent = (props: { size?: number; color?: string }) => React.ReactElement;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const sortOptions = [
  { icon: FireIcon, label: '인기순', caption: '현재 설정된 순' },
  { icon: ClockIcon, label: '최신순', caption: '최신순 정렬 중' },
  { icon: PinIcon, label: '거리순', caption: '내 위치 기준' },
];

const categories = [
  { label: '자연', caption: 'Nature' },
  { label: '문화', caption: 'Culture' },
  { label: '역사', caption: 'History' },
  { label: '쇼핑', caption: 'Shopping' },
];

const DEFAULT_SORT = 0;
const DEFAULT_CATEGORIES: readonly number[] = [0];

/** Sort option tile — mirrors src/components/search/FilterSortOption.tsx visuals, with local onPress wiring. */
function SortOptionTile({
  icon: Icon,
  label,
  caption,
  active,
  onPress,
  style,
}: {
  icon: IconComponent;
  label: string;
  caption: string;
  active: boolean;
  onPress: () => void;
  style: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          width: 72,
          height: 64,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: active ? Colors.primary : '#D8E0EC',
          backgroundColor: active ? '#EAF2FF' : Colors.white,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
          gap: 4,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: active ? Colors.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={14} color={active ? Colors.white : Colors.primary} />
      </View>
      <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: Colors.primary }}>{label}</Text>
      <Text style={{ fontFamily: FontFamily.regular, fontSize: 8, color: '#8A8A8A' }}>{caption}</Text>
    </Pressable>
  );
}

/** Category chip — mirrors src/components/search/FilterCategoryChip.tsx visuals, with local onPress wiring. */
function CategoryChip({
  label,
  caption,
  active,
  onPress,
  style,
}: {
  label: string;
  caption: string;
  active: boolean;
  onPress: () => void;
  style: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          width: 68,
          height: 50,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: active ? Colors.primary : '#D8E0EC',
          backgroundColor: active ? '#EAF2FF' : Colors.white,
          alignItems: 'center' as const,
          justifyContent: 'center' as const,
          gap: 2,
        },
        style,
      ]}
    >
      <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: Colors.primary }}>{label}</Text>
      <Text style={{ fontFamily: FontFamily.regular, fontSize: 9, color: '#8A8A8A' }}>{caption}</Text>
    </Pressable>
  );
}

export default function AttractionsFilterScreen() {
  const router = useRouter();
  const [sortIndex, setSortIndex] = useState(DEFAULT_SORT);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([...DEFAULT_CATEGORIES]);
  const [freeOnly, setFreeOnly] = useState(false);
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  const toggleCategory = (i: number) => {
    setSelectedCategories((prev) => (prev.includes(i) ? prev.filter((v) => v !== i) : [...prev, i]));
  };

  const handleReset = () => {
    setSortIndex(DEFAULT_SORT);
    setSelectedCategories([...DEFAULT_CATEGORIES]);
    setFreeOnly(false);
    setMinAmount('');
    setMaxAmount('');
  };

  return (
    <ModalCard width={558} height={489} onRequestClose={() => router.back()}>
      <ModalCloseButton onPress={() => router.back()} style={abs(518, 24)} />

      <Text style={[abs(32, 40, 380, 28), styles.title]}>여행지를 더 편하게 찾아보세요</Text>
      <Text style={[abs(32, 70, 420, 20), styles.subtitle]}>원하는 기준으로 정렬하고 필터링해 보세요.</Text>

      <Text style={[abs(32, 118, 30, 20), styles.stepNumber]}>01</Text>
      <Text style={[abs(32, 136, 160, 24), styles.sectionLabel]}>정렬 기준</Text>
      <Text style={[abs(32, 160, 90, 34), styles.sectionDesc]}>정렬할 기준을{'\n'}선택하세요.</Text>

      {sortOptions.map((opt, i) => (
        <SortOptionTile
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          caption={opt.caption}
          active={i === sortIndex}
          onPress={() => setSortIndex(i)}
          style={abs(192 + i * 80, 118)}
        />
      ))}

      <View style={[abs(32, 198, 494, 1), { backgroundColor: '#E5E9EF' }]} />

      <Text style={[abs(32, 214, 30, 20), styles.stepNumber]}>02</Text>
      <Text style={[abs(32, 232, 160, 24), styles.sectionLabel]}>카테고리</Text>
      <Text style={[abs(32, 256, 90, 46), styles.sectionDesc]}>관심 있는 테마를{'\n'}선택해 보세요{'\n'}(다중 선택 가능)</Text>

      {categories.map((cat, i) => (
        <CategoryChip
          key={cat.label}
          label={cat.label}
          caption={cat.caption}
          active={selectedCategories.includes(i)}
          onPress={() => toggleCategory(i)}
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

      <Pressable
        style={[
          abs(196, 346, 14, 14),
          {
            borderWidth: 1,
            borderColor: freeOnly ? Colors.primary : Colors.primaryMuted,
            borderRadius: 3,
            backgroundColor: freeOnly ? Colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
        onPress={() => setFreeOnly((v) => !v)}
      >
        {freeOnly && <Text style={{ fontSize: 10, lineHeight: 12, color: Colors.white }}>✓</Text>}
      </Pressable>
      <Text style={[abs(214, 344, 40, 18), styles.freeLabel]}>무료</Text>

      <View style={[abs(270, 335, 90, 28), styles.amountBox]}>
        <TextInput
          value={minAmount}
          onChangeText={setMinAmount}
          placeholder="최소 원"
          placeholderTextColor="#B7C2D4"
          keyboardType="numeric"
          style={[styles.amountInput, { outlineStyle: 'none' as any }]}
        />
      </View>
      <Text style={[abs(366, 341, 16, 16), styles.tilde]}>~</Text>
      <View style={[abs(380, 335, 90, 28), styles.amountBox]}>
        <TextInput
          value={maxAmount}
          onChangeText={setMaxAmount}
          placeholder="최대 원"
          placeholderTextColor="#B7C2D4"
          keyboardType="numeric"
          style={[styles.amountInput, { outlineStyle: 'none' as any }]}
        />
      </View>

      <Pressable
        style={[abs(32, 425, 90, 22), { flexDirection: 'row', alignItems: 'center', gap: 4 }]}
        onPress={handleReset}
      >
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
  amountInput: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.primary, width: '100%' as const, paddingHorizontal: 0 },
  tilde: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A', textAlign: 'center' as const },
  resetLabel: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.primary },
};
