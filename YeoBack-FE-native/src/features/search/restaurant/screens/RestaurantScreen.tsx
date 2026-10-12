
import { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  searchPlaces,
  type SearchResult,
  type SearchSort,
} from '@/api/search';
import { useWishlist } from '@/api/wishlist';
import { AppShell } from '@/common/components/layout/AppShell';
import { LazyMount } from '@/common/components/LazyMount';
import { Toast, useToast } from '@/common/components/feedback/Toast';
import { ChevronDownIcon } from '@/common/components/icon/SharedIcons';
import { PlaceCard } from '@/features/search/common/components/PlaceCard';
import { SearchBar } from '@/features/search/common/components/SearchBar';
import { SearchSwitcher } from '@/features/search/common/components/SearchSwitcher';
import { Colors } from '@/constants/theme';
import { useInfiniteScroll } from '@/common/hooks/useInfiniteScroll';
import { useAddToPlanner } from '@/features/planner/hooks/useAddToPlanner';

const PALETTE = [
  '#4A3226',
  '#6B5A3A',
  '#7A5C4E',
  '#B7A88E',
  '#3E4A55',
  '#5A6B4A',
];

const REGIONS = ['전체', '서울', '부산', '인천', '강원'];

const CARD_W = 200;
const CARD_H = 250;
const PAGE_SIZE = 8;
const DEBOUNCE_MS = 400;

export default function RestaurantScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const horizontalPadding = isMobile ? 20 : 32;
  const contentWidth = Math.max(0, width - horizontalPadding * 2);
  const searchWidth = Math.min(841, contentWidth);

  const params = useLocalSearchParams<{
    region?: string;
    imageOnly?: string;
    sort?: string;
  }>();

  const { isLiked, toggle } = useWishlist();
  const addToPlanner = useAddToPlanner();
  const { toast, showToast } = useToast();

  const [keyword, setKeyword] = useState('');
  const [regionOpen, setRegionOpen] = useState(false);
  const [popular, setPopular] = useState<SearchResult[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  const region =
    typeof params.region === 'string' && params.region.trim() !== ''
      ? params.region
      : undefined;

  const imageOnly = params.imageOnly === 'true';

  const sort: SearchSort =
    params.sort === 'name' || params.sort === 'popular'
      ? params.sort
      : 'default';

  const selectedRegionLabel = region ?? '전체';

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    showToast(result.message);
  };

  const handleRegionSelect = (nextRegion: string) => {
    setRegionOpen(false);

    router.replace({
      pathname: '/search/restaurant/restaurant',
      params: {
        region: nextRegion === '전체' ? '' : nextRegion,
        imageOnly: String(imageOnly),
        sort,
      },
    });
  };

  const handleFilterPress = () => {
    setRegionOpen(false);

    router.push({
      pathname: '/search/restaurant/restaurant-filter',
      params: {
        region: region ?? '',
        imageOnly: String(imageOnly),
        sort,
      },
    });
  };

  useEffect(() => {
    let cancelled = false;

    const loadPopular = async () => {
      try {
        setPopularLoading(true);

        const data = await searchPlaces({
          type: 'RESTAURANT',
          region,
          imageOnly,
          sort: 'popular',
        });

        if (cancelled) return;

        setPopular(data.slice(0, 2));
      } catch (error) {
        console.error('인기 맛집 조회 실패:', error);

        if (!cancelled) {
          setPopular([]);
        }
      } finally {
        if (!cancelled) {
          setPopularLoading(false);
        }
      }
    };

    void loadPopular();

    return () => {
      cancelled = true;
    };
  }, [region, imageOnly]);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(() => {
      const load = async () => {
        try {
          setLoading(true);

          const data = await searchPlaces({
            type: 'RESTAURANT',
            keyword: keyword.trim() || undefined,
            region,
            imageOnly,
            sort,
          });

          if (cancelled) return;

          setResults(data);
          setVisibleCount(PAGE_SIZE);
        } catch (error) {
          console.error('식당 목록 조회 실패:', error);

          if (!cancelled) {
            setResults([]);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      void load();
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [keyword, region, imageOnly, sort]);

  const visibleRest = useMemo(
    () => results.slice(0, visibleCount),
    [results, visibleCount],
  );

  const hasMore = visibleCount < results.length;

  const sentinelRef = useInfiniteScroll(
    hasMore,
    () => setVisibleCount((count) => count + PAGE_SIZE),
  );

  return (
    <AppShell activeRoute="/search/restaurant" flexContent>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-5 pb-[60px] pt-8 tablet:px-8"
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-3">
          <Text className="font-nanum text-[32px] text-text">
            식당 탐색
          </Text>

          <Text className="font-pretendard-regular text-[18px] text-text">
            당신의 여백을 채울 장소를 찾아보세요
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="grow-0"
          contentContainerStyle={{ alignItems: 'center' }}
        >
          <SearchSwitcher />
        </ScrollView>

        <View className="relative z-[100] flex-row flex-wrap items-center gap-6">
          <View className="relative z-[200]">
            <Pressable
              onPress={() => setRegionOpen((current) => !current)}
              className={`h-[42px] min-w-[150px] flex-row items-center justify-between gap-[10px] rounded-xl border px-[14px] ${
                regionOpen
                  ? 'border-primary bg-[#F9FBFF]'
                  : 'border-[#D8E1EF] bg-white'
              }`}
            >
              <Text className="font-pretendard-medium text-[15px] text-text">
                {selectedRegionLabel === '전체'
                  ? '전체 지역'
                  : selectedRegionLabel}
              </Text>

              <View
                className="items-center justify-center"
                style={
                  regionOpen
                    ? { transform: [{ rotate: '180deg' }] }
                    : undefined
                }
              >
                <ChevronDownIcon size={14} color={Colors.primary} />
              </View>
            </Pressable>

            {regionOpen && (
              <View
                className="absolute left-0 top-12 z-[500] w-[150px] rounded-xl border border-[#D8E1EF] bg-white py-[6px] shadow-lg"
                style={{ elevation: 500 }}
              >
                {REGIONS.map((item) => {
                  const active = item === selectedRegionLabel;

                  return (
                    <Pressable
                      key={item}
                      onPress={() => handleRegionSelect(item)}
                      className={`min-h-[38px] flex-row items-center justify-between px-[14px] ${
                        active ? 'bg-[#EAF2FF]' : 'bg-white'
                      }`}
                    >
                      <Text
                        className={`text-[14px] ${
                          active
                            ? 'font-pretendard-semibold text-text'
                            : 'font-pretendard-regular text-text-muted'
                        }`}
                      >
                        {item === '전체' ? '전체 지역' : item}
                      </Text>

                      {active && (
                        <Text className="font-pretendard-bold text-[13px] text-text">
                          ✓
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <Text className="font-pretendard-semibold text-[20px] text-text">
            인기 맛집
          </Text>
        </View>

        {popularLoading ? (
          <Text className="font-pretendard-regular text-[18px] text-text">
            불러오는 중...
          </Text>
        ) : popular.length === 0 ? (
          <Text className="font-pretendard-regular text-[14px] text-text-muted">
            표시할 인기 맛집이 없어요
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-5">
            {popular.map((item, index) => (
              <LazyMount
                key={`${item.type}-${item.id}`}
                width={322}
                height={230}
              >
                <PlaceCard
                  width={322}
                  height={230}
                  imageHeight={130}
                  rank={index + 1}
                  placeholderColor={PALETTE[index % PALETTE.length]}
                  imageUrl={item.imageUrl ?? undefined}
                  title={item.name}
                  location={item.address}
                  liked={isLiked(item.type, item.id)}
                  onToggleLike={() => toggle(item.type, item.id)}
                  onAddPress={() => handleAddToPlanner(item)}
                />
              </LazyMount>
            ))}
          </View>
        )}

        <SearchBar
          placeholder="식당 이름이나 위치를 검색해주세요"
          width={searchWidth}
          value={keyword}
          onChangeText={setKeyword}
          onFilterPress={handleFilterPress}
        />

        {(region || imageOnly || sort !== 'default') && (
          <View className="flex-row flex-wrap gap-2">
            {region && (
              <View className="min-h-7 items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text className="font-pretendard-medium text-[12px] text-text">
                  {region}
                </Text>
              </View>
            )}

            {imageOnly && (
              <View className="min-h-7 items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text className="font-pretendard-medium text-[12px] text-text">
                  사진 있음
                </Text>
              </View>
            )}

            {sort === 'name' && (
              <View className="min-h-7 items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text className="font-pretendard-medium text-[12px] text-text">
                  이름순
                </Text>
              </View>
            )}

            {sort === 'popular' && (
              <View className="min-h-7 items-center justify-center rounded-full bg-[#EAF2FF] px-[11px]">
                <Text className="font-pretendard-medium text-[12px] text-text">
                  인기순
                </Text>
              </View>
            )}
          </View>
        )}

        {loading ? (
          <Text className="font-pretendard-regular text-[18px] text-text">
            불러오는 중...
          </Text>
        ) : visibleRest.length === 0 ? (
          <Text className="font-pretendard-regular text-[18px] text-text">
            표시할 식당이 없어요
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-x-5 gap-y-10">
            {visibleRest.map((item, index) => (
              <LazyMount
                key={`${item.type}-${item.id}`}
                width={CARD_W}
                height={CARD_H}
              >
                <PlaceCard
                  width={CARD_W}
                  height={CARD_H}
                  imageHeight={168}
                  placeholderColor={
                    PALETTE[(index + 2) % PALETTE.length]
                  }
                  imageUrl={item.imageUrl ?? undefined}
                  title={item.name}
                  location={item.address}
                  liked={isLiked(item.type, item.id)}
                  onToggleLike={() => toggle(item.type, item.id)}
                  onAddPress={() => handleAddToPlanner(item)}
                />
              </LazyMount>
            ))}
          </View>
        )}

        {hasMore && (
          <View ref={sentinelRef}>
            <Text className="font-pretendard-regular text-[14px] text-[#8A8A8A]">
              더 불러오는 중...
            </Text>
          </View>
        )}
      </ScrollView>

      {toast ? (
        <Toast key={toast.key} message={toast.message} />
      ) : null}
    </AppShell>
  );
}
