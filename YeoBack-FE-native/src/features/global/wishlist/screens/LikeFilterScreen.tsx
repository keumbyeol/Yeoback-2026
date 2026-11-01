
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  useEffect,
  useState,
  type ComponentType,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { getSearchRegions } from '@/api/search';

import { AuthButton } from '@/features/auth/components/AuthButton';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { RefreshIcon } from '@/common/components/icon/SharedIcons';
import { FlameIcon } from '@/features/global/wishlist/components/icons';
import { FilterOptionTile } from '@/features/global/wishlist/components/FilterOptionTile';
import { Colors } from '@/constants/theme';

type LikeCategory =
  | 'ALL'
  | 'PLACE'
  | 'RESTAURANT'
  | 'ACCOMMODATION';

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

// 지역 목록 캐시
let cachedRegions: string[] | null = null;
let pendingRegions: Promise<string[]> | null = null;

// Spring Boot 검색 전용 지역 API 조회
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
            .filter(
              (item) => item !== '' && item !== '전체',
            ),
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
      className="h-10 min-w-[68px] items-center justify-center rounded-[10px] border px-3"
      style={{
        borderColor: active
          ? Colors.primary
          : '#D8E0EC',
        backgroundColor: active
          ? '#EAF2FF'
          : Colors.white,
      }}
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
          borderColor: active
            ? Colors.primary
            : '#D8E0EC',
          backgroundColor: active
            ? '#EAF2FF'
            : Colors.white,
        },
        style,
      ]}
    >
      <View
        className="h-[22px] w-[22px] items-center justify-center rounded-full"
        style={{
          backgroundColor: active
            ? Colors.primary
            : 'transparent',
        }}
      >
        <Icon
          size={14}
          color={
            active
              ? Colors.white
              : Colors.primary
          }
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
    typeof params.region === 'string' &&
    params.region.trim() !== ''
      ? params.region
      : '전체';

  const initialSort: LikeSort =
    params.sort === 'name' ||
    params.sort === 'popular'
      ? params.sort
      : 'default';

  const [category, setCategory] =
    useState<LikeCategory>(initialCategory);

  const [region, setRegion] =
    useState(initialRegion);

  const [sort, setSort] =
    useState<LikeSort>(initialSort);

  const [regions, setRegions] =
    useState<string[]>(cachedRegions ?? []);

  const [regionLoading, setRegionLoading] =
    useState(false);

  const [regionError, setRegionError] =
    useState(false);

  const [retryCount, setRetryCount] =
    useState(0);

  // 지역 목록 조회
  useEffect(() => {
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
        if (cancelled) return;

        setRegions(result);
        setRegionError(false);
      })
      .catch((error) => {
        console.error(
          '[찜 필터] 지역 목록 조회 실패:',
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
  }, [retryCount]);

  // 지역 목록 구성
  const displayedRegions = [
    '전체',
    ...regions,
  ];

  // 이전에 선택한 지역이 목록에 없어도 유지
  if (
    region !== '전체' &&
    !displayedRegions.includes(region)
  ) {
    displayedRegions.push(region);
  }

  // 필터 초기화
  const handleReset = () => {
    setCategory('ALL');
    setRegion('전체');
    setSort('default');
  };

  // 필터 적용
  const handleApply = () => {
    router.replace({
      pathname: '/global/wishlist',
      params: {
        category:
          category === 'ALL' ? '' : category,
        region:
          region === '전체' ? '' : region,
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
      {/* 모달 제목 */}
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

      {/* 01 카테고리 */}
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
          onPress={() =>
            setCategory(item.value)
          }
          style={abs(175 + index * 78, 126)}
        />
      ))}

      <View
        className="h-px bg-[#E4E4E4]"
        style={abs(40, 204, 478, 1)}
      />

      {/* 02 지역 */}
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

      {/* 지역 선택 영역 */}
      <View
        style={{
          ...abs(175, 226, 343, 84),
        }}
      >
        <ScrollView
          nestedScrollEnabled
          showsVerticalScrollIndicator
          contentContainerStyle={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            paddingBottom: 4,
          }}
        >
          {displayedRegions.map((item) => (
            <RegionChip
              key={item}
              label={item}
              active={region === item}
              onPress={() =>
                setRegion(item)
              }
            />
          ))}

          {regionLoading && (
            <View className="flex-row items-center gap-2 py-2">
              <ActivityIndicator
                size="small"
                color={Colors.primary}
              />

              <Text className="font-pretendard-regular text-[11px] text-[#8A8A8A]">
                지역 불러오는 중...
              </Text>
            </View>
          )}

          {regionError && (
            <View className="gap-1 py-1">
              <Text className="font-pretendard-regular text-[11px] text-[#8A8A8A]">
                지역을 불러오지 못했습니다.
              </Text>

              <Pressable
                onPress={() =>
                  setRetryCount(
                    (current) => current + 1,
                  )
                }
                className="self-start py-1"
              >
                <Text
                  className="font-pretendard-medium text-[11px]"
                  style={{ color: Colors.primary }}
                >
                  다시 시도
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>

      <View
        className="h-px bg-[#E4E4E4]"
        style={abs(40, 316, 478, 1)}
      />

      {/* 03 정렬 기준 */}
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
          onPress={() =>
            setSort(option.value)
          }
          style={abs(192 + index * 98, 336)}
        />
      ))}

      {/* 초기화 */}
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

      {/* 적용하기 */}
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
