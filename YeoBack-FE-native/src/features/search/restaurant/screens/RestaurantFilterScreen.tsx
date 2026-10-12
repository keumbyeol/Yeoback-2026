
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactElement, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { AuthButton } from '@/features/auth/components/AuthButton';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { RefreshIcon } from '@/common/components/icon/SharedIcons';
import { ModalCloseButton } from '@/features/search/common/components/ModalCloseButton';
import { FireIcon } from '@/features/search/common/components/icons';
import type { SearchSort } from '@/api/search';

type IconComponent = (props: {
  size?: number;
  color?: string;
}) => ReactElement;

const REGIONS = ['전체', '서울', '부산', '인천', '강원'];

const SORT_OPTIONS: {
  label: string;
  caption: string;
  value: SearchSort;
  icon: IconComponent;
}[] = [
  {
    icon: RefreshIcon,
    label: '기본순',
    caption: '기본 정렬',
    value: 'default',
  },
  {
    icon: NameSortIcon,
    label: '이름순',
    caption: '가나다순',
    value: 'name',
  },
  {
    icon: FireIcon,
    label: '인기순',
    caption: '찜 많은 순',
    value: 'popular',
  },
];

function NameSortIcon({
  size = 14,
  color = '#173C76',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Text
      className="font-pretendard-semibold"
      style={{
        fontSize: Math.max(10, size - 2),
        color,
      }}
    >
      가
    </Text>
  );
}

function RegionChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`h-10 min-w-[68px] items-center justify-center rounded-[10px] border px-3 ${
        active
          ? 'border-[#173C76] bg-[#E7F1FF]'
          : 'border-[#D8E0EC] bg-white'
      }`}
    >
      <Text className="font-pretendard-medium text-[13px] text-text">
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
}: {
  icon: IconComponent;
  label: string;
  caption: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`h-[66px] min-w-[88px] items-center justify-center gap-1 rounded-[10px] border px-3 ${
        active
          ? 'border-[#173C76] bg-[#E7F1FF]'
          : 'border-[#D8E0EC] bg-white'
      }`}
    >
      <View
        className={`h-[22px] w-[22px] items-center justify-center rounded-full ${
          active ? 'bg-[#173C76]' : 'bg-transparent'
        }`}
      >
        <Icon size={14} color={active ? '#FFFFFF' : '#173C76'} />
      </View>

      <Text className="font-pretendard-medium text-[12px] text-text">
        {label}
      </Text>

      <Text className="font-pretendard-regular text-[9px] text-text-secondary">
        {caption}
      </Text>
    </Pressable>
  );
}

function FilterSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <View className="flex-row flex-wrap gap-x-4 gap-y-3">
      <View className="w-[122px] shrink-0">
        <Text className="font-pretendard-semibold text-[13px] text-text">
          {number}
        </Text>

        <Text className="mt-1 font-pretendard-semibold text-[17px] text-text">
          {title}
        </Text>

        <Text className="mt-2 font-pretendard-regular text-[11px] leading-[16px] text-text-secondary">
          {description}
        </Text>
      </View>

      <View className="min-w-[180px] flex-1 justify-center">
        {children}
      </View>
    </View>
  );
}

export default function RestaurantFilterScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const params = useLocalSearchParams<{
    region?: string;
    imageOnly?: string;
    sort?: string;
  }>();

  const initialRegion =
    typeof params.region === 'string' && params.region.trim() !== ''
      ? params.region
      : '전체';

  const initialImageOnly = params.imageOnly === 'true';

  const initialSort: SearchSort =
    params.sort === 'name' || params.sort === 'popular'
      ? params.sort
      : 'default';

  const [selectedRegion, setSelectedRegion] = useState(initialRegion);
  const [imageOnly, setImageOnly] = useState(initialImageOnly);
  const [sort, setSort] = useState<SearchSort>(initialSort);

  const modalWidth = Math.min(558, Math.max(280, width - 32));
  const modalHeight = Math.min(540, Math.max(280, height - 48));
  const compact = modalWidth < 430;

  const handleReset = () => {
    setSelectedRegion('전체');
    setImageOnly(false);
    setSort('default');
  };

  const handleApply = () => {
    router.replace({
      pathname: '/search/restaurant/restaurant',
      params: {
        region: selectedRegion === '전체' ? '' : selectedRegion,
        imageOnly: String(imageOnly),
        sort,
      },
    });
  };

  return (
    <ModalCard
      width={modalWidth}
      height={modalHeight}
      onRequestClose={() => router.back()}
    >
      <View className="relative flex-1">
        <View className="absolute right-5 top-5 z-10">
          <ModalCloseButton onPress={() => router.back()} />
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: compact ? 20 : 32,
            paddingTop: 36,
            paddingBottom: 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-7 pr-8">
            <Text
              className={`font-pretendard-semibold text-text ${
                compact ? 'text-[18px]' : 'text-[20px]'
              }`}
            >
              식당을 더 편하게 찾아보세요
            </Text>

            <Text className="mt-2 font-pretendard-regular text-[13px] text-text-secondary">
              원하는 지역과 조건을 선택해 보세요.
            </Text>
          </View>

          <FilterSection
            number="01"
            title="지역"
            description={'식당을 찾을 지역을\n선택하세요.'}
          >
            <View className="flex-row flex-wrap gap-2">
              {REGIONS.map((region) => (
                <RegionChip
                  key={region}
                  label={region}
                  active={selectedRegion === region}
                  onPress={() => setSelectedRegion(region)}
                />
              ))}
            </View>
          </FilterSection>

          <View className="my-5 h-px bg-[#E5E9EF]" />

          <FilterSection
            number="02"
            title="사진"
            description={'사진이 있는 식당만\n확인할 수 있어요.'}
          >
            <Pressable
              onPress={() => setImageOnly((current) => !current)}
              className={`min-h-[48px] flex-row items-center gap-3 rounded-[10px] border px-3 py-2 ${
                imageOnly
                  ? 'border-[#173C76] bg-[#E7F1FF]'
                  : 'border-[#D8E0EC] bg-white'
              }`}
            >
              <View
                className={`h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${
                  imageOnly
                    ? 'border-[#173C76] bg-[#173C76]'
                    : 'border-[#A0AEC0] bg-white'
                }`}
              >
                {imageOnly && (
                  <Text className="font-pretendard-semibold text-[11px] text-white">
                    ✓
                  </Text>
                )}
              </View>

              <View className="min-w-0 flex-1">
                <Text className="font-pretendard-medium text-[13px] text-text">
                  사진 있는 식당만 보기
                </Text>

                <Text className="mt-0.5 font-pretendard-regular text-[10px] text-text-secondary">
                  이미지가 등록된 결과만 표시
                </Text>
              </View>
            </Pressable>
          </FilterSection>

          <View className="my-5 h-px bg-[#E5E9EF]" />

          <FilterSection
            number="03"
            title="정렬 기준"
            description={'결과를 어떤 순서로\n볼지 선택하세요.'}
          >
            <View className="flex-row flex-wrap gap-2">
              {SORT_OPTIONS.map((option) => (
                <SortOptionTile
                  key={option.value}
                  icon={option.icon}
                  label={option.label}
                  caption={option.caption}
                  active={sort === option.value}
                  onPress={() => setSort(option.value)}
                />
              ))}
            </View>
          </FilterSection>
        </ScrollView>

        <View
          className={`flex-row items-center justify-between border-t border-[#E5E9EF] bg-white ${
            compact ? 'px-5 py-3' : 'px-8 py-4'
          }`}
        >
          <Pressable
            onPress={handleReset}
            className="flex-row items-center gap-1 py-2"
          >
            <RefreshIcon size={13} color="#173C76" />

            <Text className="font-pretendard-medium text-[14px] text-text">
              초기화
            </Text>
          </Pressable>

          <View style={{ width: compact ? 136 : 176 }}>
            <AuthButton
              label="적용하기"
              variant="filled"
              onPress={handleApply}
              style={{
                width: '100%',
                height: 36,
                borderRadius: 10,
              }}
            />
          </View>
        </View>
      </View>
    </ModalCard>
  );
}
