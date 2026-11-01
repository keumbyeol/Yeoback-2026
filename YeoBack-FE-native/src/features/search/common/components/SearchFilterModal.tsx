
import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { getSearchRegions, type SearchSort } from '@/api/search';
import { AuthButton } from '@/features/auth/components/AuthButton';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { RefreshIcon } from '@/common/components/icon/SharedIcons';
import { ModalCloseButton } from '@/features/search/common/components/ModalCloseButton';
import { FireIcon } from '@/features/search/common/components/icons';

// 검색 전용 지역 목록 캐시
let cachedRegions: string[] | null = null;
let pendingRegions: Promise<string[]> | null = null;

// Spring Boot 검색 전용 API 사용
function loadRegions(): Promise<string[]> {
  if (cachedRegions !== null) {
    return Promise.resolve(cachedRegions);
  }

  if (pendingRegions) {
    return pendingRegions;
  }

  pendingRegions = getSearchRegions()
    .then((items) => {
      const unique = Array.from(
        new Set(
          items
            .map((item) => item.trim())
            .filter((item) => item && item !== '전체'),
        ),
      );

      cachedRegions = unique;

      return unique;
    })
    .finally(() => {
      pendingRegions = null;
    });

  return pendingRegions;
}

export type SearchFilterType =
  | 'accommodation'
  | 'attraction'
  | 'restaurant';

export type SearchFilterValues = {
  region: string;
  imageOnly: boolean;
  sort: SearchSort;
};

type Props = {
  visible: boolean;
  type: SearchFilterType;
  region?: string;
  imageOnly?: boolean;
  sort?: SearchSort;
  onClose: () => void;
  onApply: (values: SearchFilterValues) => void;
};

type IconComponent = (props: {
  size?: number;
  color?: string;
}) => ReactElement;

const COPY: Record<
  SearchFilterType,
  {
    title: string;
    region: string;
    photo: string;
    checkbox: string;
  }
> = {
  accommodation: {
    title: '숙소를 더 편하게 찾아보세요',
    region: '숙소를 찾을 지역을\n선택하세요.',
    photo: '사진이 있는 숙소만\n확인할 수 있어요.',
    checkbox: '사진 있는 숙소만 보기',
  },
  attraction: {
    title: '여행지를 더 편하게 찾아보세요',
    region: '여행할 지역을\n선택하세요.',
    photo: '사진이 있는 장소만\n확인할 수 있어요.',
    checkbox: '사진 있는 장소만 보기',
  },
  restaurant: {
    title: '식당을 더 편하게 찾아보세요',
    region: '식당을 찾을 지역을\n선택하세요.',
    photo: '사진이 있는 식당만\n확인할 수 있어요.',
    checkbox: '사진 있는 식당만 보기',
  },
};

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
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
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
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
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
        <Icon
          size={14}
          color={active ? '#FFFFFF' : '#173C76'}
        />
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

export default function SearchFilterModal({
  visible,
  type,
  region = '',
  imageOnly = false,
  sort = 'default',
  onClose,
  onApply,
}: Props) {
  const { width, height } = useWindowDimensions();

  const modalWidth = Math.min(
    558,
    Math.max(1, width - 32),
  );

  const modalHeight = Math.min(
    540,
    Math.max(1, height - 48),
  );

  const compact = modalWidth < 430;
  const copy = COPY[type];

  const [selectedRegion, setSelectedRegion] = useState(
    region || '전체',
  );

  const [selectedImageOnly, setSelectedImageOnly] =
    useState(imageOnly);

  const [selectedSort, setSelectedSort] =
    useState<SearchSort>(sort);

  const [regions, setRegions] = useState<string[]>(
    cachedRegions ?? [],
  );

  const [regionLoading, setRegionLoading] =
    useState(false);

  const [regionError, setRegionError] =
    useState(false);

  const [retryCount, setRetryCount] =
    useState(0);

  // 모달을 열 때 적용된 필터 값으로 초기화
  useEffect(() => {
    if (!visible) return;

    setSelectedRegion(region || '전체');
    setSelectedImageOnly(imageOnly);
    setSelectedSort(sort);
  }, [visible, region, imageOnly, sort]);

  // 검색 전용 지역 API 조회
  useEffect(() => {
    if (!visible) return;

    if (cachedRegions !== null) {
      setRegions(cachedRegions);
      setRegionError(false);
      setRegionLoading(false);
      return;
    }

    let cancelled = false;

    setRegionLoading(true);
    setRegionError(false);

    void loadRegions()
      .then((result) => {
        if (!cancelled) {
          setRegions(result);
          setRegionError(false);
        }
      })
      .catch((error) => {
        console.error(
          '[검색 필터] 검색 전용 지역 조회 실패:',
          error,
        );

        if (!cancelled) {
          setRegionError(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setRegionLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [visible, retryCount]);

  // 필터 초기화
  const handleReset = () => {
    setSelectedRegion('전체');
    setSelectedImageOnly(false);
    setSelectedSort('default');
  };

  // 필터 적용
  const handleApply = () => {
    onApply({
      region:
        selectedRegion === '전체'
          ? ''
          : selectedRegion,
      imageOnly: selectedImageOnly,
      sort: selectedSort,
    });
  };

  const displayedRegions = [
    '전체',
    ...regions,
  ];

  // 기존에 선택된 지역이 목록에 없어도 표시
  if (
    selectedRegion !== '전체' &&
    !displayedRegions.includes(selectedRegion)
  ) {
    displayedRegions.push(selectedRegion);
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <ModalCard
        width={modalWidth}
        height={modalHeight}
        onRequestClose={onClose}
      >
        <View className="relative flex-1">
          <View className="absolute right-5 top-5 z-10">
            <ModalCloseButton onPress={onClose} />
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
                  compact
                    ? 'text-[18px]'
                    : 'text-[20px]'
                }`}
              >
                {copy.title}
              </Text>

              <Text className="mt-2 font-pretendard-regular text-[13px] text-text-secondary">
                원하는 지역과 조건을 선택해 보세요.
              </Text>
            </View>

            {/* 지역 필터 */}
            <FilterSection
              number="01"
              title="지역"
              description={copy.region}
            >
              <View className="gap-2">
                <View className="flex-row flex-wrap gap-2">
                  {displayedRegions.map((item) => (
                    <RegionChip
                      key={item}
                      label={item}
                      active={selectedRegion === item}
                      onPress={() =>
                        setSelectedRegion(item)
                      }
                    />
                  ))}
                </View>

                {regionLoading && (
                  <Text className="font-pretendard-regular text-[12px] text-text-secondary">
                    지역 목록을 불러오는 중...
                  </Text>
                )}

                {regionError && (
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text className="font-pretendard-regular text-[12px] text-text-secondary">
                      지역 조회에 실패했습니다. 전체 검색은 계속 이용할 수 있습니다.
                    </Text>

                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        setRetryCount(
                          (count) => count + 1,
                        )
                      }
                      className="rounded-lg border border-[#D8E0EC] bg-white px-3 py-2"
                    >
                      <Text className="font-pretendard-medium text-[12px] text-text">
                        다시 시도
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </FilterSection>

            <View className="my-5 h-px bg-[#E5E9EF]" />

            {/* 사진 필터 */}
            <FilterSection
              number="02"
              title="사진"
              description={copy.photo}
            >
              <Pressable
                onPress={() =>
                  setSelectedImageOnly(
                    (current) => !current,
                  )
                }
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: selectedImageOnly,
                }}
                className={`min-h-[48px] flex-row items-center gap-3 rounded-[10px] border px-3 py-2 ${
                  selectedImageOnly
                    ? 'border-[#173C76] bg-[#E7F1FF]'
                    : 'border-[#D8E0EC] bg-white'
                }`}
              >
                <View
                  className={`h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${
                    selectedImageOnly
                      ? 'border-[#173C76] bg-[#173C76]'
                      : 'border-[#A0AEC0] bg-white'
                  }`}
                >
                  {selectedImageOnly && (
                    <Text className="font-pretendard-semibold text-[11px] text-white">
                      ✓
                    </Text>
                  )}
                </View>

                <View className="min-w-0 flex-1">
                  <Text className="font-pretendard-medium text-[13px] text-text">
                    {copy.checkbox}
                  </Text>

                  <Text className="mt-0.5 font-pretendard-regular text-[10px] text-text-secondary">
                    {type === 'accommodation'
                      ? '실제 사진이 등록된 숙소만 표시합니다.'
                      : '기본 이미지는 제외하고 실제 사진이 등록된 장소만 표시합니다.'}
                  </Text>
                </View>
              </Pressable>
            </FilterSection>

            <View className="my-5 h-px bg-[#E5E9EF]" />

            {/* 정렬 기준 */}
            <FilterSection
              number="03"
              title="정렬 기준"
              description={
                '결과를 어떤 순서로\n볼지 선택하세요.'
              }
            >
              <View className="flex-row flex-wrap gap-2">
                {SORT_OPTIONS.map((option) => (
                  <SortOptionTile
                    key={option.value}
                    icon={option.icon}
                    label={option.label}
                    caption={option.caption}
                    active={
                      selectedSort === option.value
                    }
                    onPress={() =>
                      setSelectedSort(option.value)
                    }
                  />
                ))}
              </View>
            </FilterSection>
          </ScrollView>

          {/* 하단 버튼 */}
          <View
            className={`flex-row items-center justify-between border-t border-[#E5E9EF] bg-white ${
              compact
                ? 'px-5 py-3'
                : 'px-8 py-4'
            }`}
          >
            <Pressable
              onPress={handleReset}
              className="flex-row items-center gap-1 py-2"
            >
              <RefreshIcon
                size={13}
                color="#173C76"
              />

              <Text className="font-pretendard-medium text-[14px] text-text">
                초기화
              </Text>
            </Pressable>

            <View
              style={{
                width: compact ? 136 : 176,
              }}
            >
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
    </Modal>
  );
}
