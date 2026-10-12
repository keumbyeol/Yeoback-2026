
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ComponentType } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AuthButton } from '@/features/auth/components/AuthButton';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { RefreshIcon } from '@/common/components/icon/SharedIcons';
import { FlameIcon } from '@/features/global/wishlist/components/icons';
import { FilterOptionTile } from '@/features/global/wishlist/components/FilterOptionTile';
import { Colors } from '@/constants/theme';

type LikeCategory = 'ALL' | 'PLACE' | 'RESTAURANT' | 'ACCOMMODATION';
type LikeSort = 'default' | 'name' | 'popular';

type IconComponent = ComponentType<{
  size?: number;
  color?: string;
}>;

const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const CATEGORIES: {
  label: string;
  value: LikeCategory;
}[] = [
  { label: '전체', value: 'ALL' },
  { label: '관광지', value: 'PLACE' },
  { label: '식당', value: 'RESTAURANT' },
  { label: '숙소', value: 'ACCOMMODATION' },
];

const REGIONS = ['전체', '서울', '부산', '인천', '강원'];

function NameSortIcon({
  size = 14,
  color = Colors.primary,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Text
      className="font-pretendard-bold"
      style={{
        fontSize: Math.max(10, size - 2),
        color,
      }}
    >
      가
    </Text>
  );
}

function DefaultSortIcon({
  size = 14,
  color = Colors.primary,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Text
      className="font-pretendard-bold"
      style={{
        fontSize: Math.max(10, size - 2),
        color,
      }}
    >
      ≡
    </Text>
  );
}

const SORT_OPTIONS: {
  label: string;
  caption: string;
  value: LikeSort;
  icon: IconComponent;
}[] = [
  {
    icon: DefaultSortIcon,
    label: '기본순',
    caption: '찜한 순서',
    value: 'default',
  },
  {
    icon: NameSortIcon,
    label: '이름순',
    caption: '가나다순',
    value: 'name',
  },
  {
    icon: FlameIcon,
    label: '인기순',
    caption: '찜 많은 순',
    value: 'popular',
  },
];

function RegionChip({
  label,
  active,
  onPress,
  style,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  style: ReturnType<typeof abs>;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="h-10 w-[68px] items-center justify-center rounded-[10px] border"
      style={[
        {
          borderColor: active ? Colors.primary : '#D8E0EC',
          backgroundColor: active ? '#EAF2FF' : Colors.white,
        },
        style,
      ]}
    >
      <Text
        className="font-pretendard-medium text-[13px]"
        style={{ color: Colors.primary }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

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
  style: ReturnType<typeof abs>;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="h-[66px] w-[88px] items-center justify-center gap-1 rounded-[10px] border"
      style={[
        {
          borderColor: active ? Colors.primary : '#D8E0EC',
          backgroundColor: active ? '#EAF2FF' : Colors.white,
        },
        style,
      ]}
    >
      <View
        className="h-[22px] w-[22px] items-center justify-center rounded-full"
        style={{
          backgroundColor: active ? Colors.primary : 'transparent',
        }}
      >
        <Icon
          size={14}
          color={active ? Colors.white : Colors.primary}
        />
      </View>

      <Text
        className="font-pretendard-medium text-[12px]"
        style={{ color: Colors.primary }}
      >
        {label}
      </Text>

      <Text className="font-pretendard-regular text-[8px] text-[#8A8A8A]">
        {caption}
      </Text>
    </Pressable>
  );
}

export default function LikeFilterScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    category?: string;
    region?: string;
    sort?: string;
  }>();

  const initialCategory: LikeCategory =
    params.category === 'PLACE' ||
    params.category === 'RESTAURANT' ||
    params.category === 'ACCOMMODATION'
      ? params.category
      : 'ALL';

  const initialRegion =
    typeof params.region === 'string' && params.region.trim() !== ''
      ? params.region
      : '전체';

  const initialSort: LikeSort =
    params.sort === 'name' || params.sort === 'popular'
      ? params.sort
      : 'default';

  const [category, setCategory] = useState<LikeCategory>(initialCategory);
  const [region, setRegion] = useState(initialRegion);
  const [sort, setSort] = useState<LikeSort>(initialSort);

  const handleReset = () => {
    setCategory('ALL');
    setRegion('전체');
    setSort('default');
  };

  const handleApply = () => {
    router.replace({
      pathname: '/global/wishlist',
      params: {
        category: category === 'ALL' ? '' : category,
        region: region === '전체' ? '' : region,
        sort,
      },
    });
  };

  return (
    <ModalCard
      width={558}
      height={489}
      onRequestClose={() => router.back()}
    >
      <Text
        className="font-pretendard-semibold text-[19px]"
        style={[
          abs(40, 45, 480, 26),
          { color: Colors.primary },
        ]}
      >
        찜한 장소를 더 편하게 찾아보세요
      </Text>

      <Text
        className="font-pretendard-regular text-[13px]"
        style={[
          abs(40, 74, 480, 18),
          { color: Colors.textBody },
        ]}
      >
        카테고리와 지역을 선택하고 정렬해 보세요.
      </Text>

      <Text
        className="font-pretendard-semibold text-[11px] text-[#7FA6E0]"
        style={abs(40, 112, 40, 16)}
      >
        01
      </Text>

      <Text
        className="font-pretendard-bold text-[16px]"
        style={[
          abs(40, 130, 130, 22),
          { color: Colors.primary },
        ]}
      >
        카테고리
      </Text>

      <Text
        className="font-pretendard-regular text-[11px] leading-[16px]"
        style={[
          abs(40, 154, 120, 36),
          { color: Colors.textBody },
        ]}
      >
        확인할 장소 종류를{'\n'}선택하세요.
      </Text>

      {CATEGORIES.map((item, index) => (
        <FilterOptionTile
          key={item.value}
          label={item.label}
          selected={category === item.value}
          width={70}
          height={38}
          onPress={() => setCategory(item.value)}
          style={abs(175 + index * 78, 126)}
        />
      ))}

      <View
        className="h-px bg-[#E4E4E4]"
        style={abs(40, 204, 478, 1)}
      />

      <Text
        className="font-pretendard-semibold text-[11px] text-[#7FA6E0]"
        style={abs(40, 222, 40, 16)}
      >
        02
      </Text>

      <Text
        className="font-pretendard-bold text-[16px]"
        style={[
          abs(40, 240, 130, 22),
          { color: Colors.primary },
        ]}
      >
        지역
      </Text>

      <Text
        className="font-pretendard-regular text-[11px] leading-[16px]"
        style={[
          abs(40, 264, 120, 36),
          { color: Colors.textBody },
        ]}
      >
        원하는 지역의 장소만{'\n'}확인하세요.
      </Text>

      {REGIONS.map((item, index) => (
        <RegionChip
          key={item}
          label={item}
          active={region === item}
          onPress={() => setRegion(item)}
          style={abs(
            175 + (index % 4) * 78,
            226 + Math.floor(index / 4) * 48,
          )}
        />
      ))}

      <View
        className="h-px bg-[#E4E4E4]"
        style={abs(40, 316, 478, 1)}
      />

      <Text
        className="font-pretendard-semibold text-[11px] text-[#7FA6E0]"
        style={abs(40, 334, 40, 16)}
      >
        03
      </Text>

      <Text
        className="font-pretendard-bold text-[16px]"
        style={[
          abs(40, 352, 130, 22),
          { color: Colors.primary },
        ]}
      >
        정렬 기준
      </Text>

      <Text
        className="font-pretendard-regular text-[11px] leading-[16px]"
        style={[
          abs(40, 376, 120, 34),
          { color: Colors.textBody },
        ]}
      >
        결과를 어떤 순서로{'\n'}볼지 선택하세요.
      </Text>

      {SORT_OPTIONS.map((option, index) => (
        <SortOptionTile
          key={option.value}
          icon={option.icon}
          label={option.label}
          caption={option.caption}
          active={sort === option.value}
          onPress={() => setSort(option.value)}
          style={abs(192 + index * 98, 336)}
        />
      ))}

      <Pressable
        className="flex-row items-center gap-1"
        style={abs(40, 448, 100, 20)}
        onPress={handleReset}
      >
        <RefreshIcon
          size={13}
          color={Colors.primary}
        />

        <Text
          className="font-pretendard-regular text-[14px]"
          style={{ color: Colors.primary }}
        >
          초기화
        </Text>
      </Pressable>

      <AuthButton
        label="적용하기"
        variant="filled"
        onPress={handleApply}
        style={{
          ...abs(340, 436, 178, 36),
          borderRadius: 10,
        }}
      />
    </ModalCard>
  );
}
