
import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  searchPlaces,
  type SearchResult,
} from '@/api/search';
import { useWishlist } from '@/api/wishlist';
import { AppShell } from '@/common/components/layout/AppShell';
import { LazyMount } from '@/common/components/LazyMount';
import { Toast, useToast } from '@/common/components/feedback/Toast';
import { PlaceCard } from '@/features/search/common/components/PlaceCard';
import { SearchBar } from '@/features/search/common/components/SearchBar';
import { SearchSwitcher } from '@/features/search/common/components/SearchSwitcher';
import { FilterChip } from '@/features/search/common/components/FilterChip';
import { useInfiniteScroll } from '@/common/hooks/useInfiniteScroll';
import { useAddToPlanner } from '@/features/planner/hooks/useAddToPlanner';
import SearchFilterModal, {
  type SearchFilterValues,
} from '@/features/search/common/components/SearchFilterModal';

const PALETTE = [
  '#4A3226',
  '#6B5A3A',
  '#7A5C4E',
  '#B7A88E',
  '#3E4A55',
  '#5A6B4A',
];

const CARD_W = 200;
const CARD_H = 250;
const PAGE_SIZE = 8;
const DEBOUNCE_MS = 400;

export default function RestaurantScreen() {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const horizontalPadding = isMobile ? 20 : 32;
  const contentWidth = Math.max(
    0,
    width - horizontalPadding * 2,
  );
  const searchWidth = Math.min(841, contentWidth);

  const { isLiked, toggle } = useWishlist();
  const addToPlanner = useAddToPlanner();
  const { toast, showToast } = useToast();

  const [keyword, setKeyword] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const [filters, setFilters] = useState<SearchFilterValues>({
    region: '',
    imageOnly: false,
    sort: 'default',
  });

  const [popular, setPopular] = useState<SearchResult[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  const { region: selectedRegion, imageOnly, sort } = filters;
  const region = selectedRegion || undefined;

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    showToast(result.message);
  };

  const handleFilterPress = () => setFilterOpen(true);

  // 태그의 X 버튼으로 해당 필터만 해제
  const removeRegion = () => {
    setFilters(current => ({
      ...current,
      region: '',
    }));
  };

  const removeImageOnly = () => {
    setFilters(current => ({
      ...current,
      imageOnly: false,
    }));
  };

  const removeSort = () => {
    setFilters(current => ({
      ...current,
      sort: 'default',
    }));
  };

  // 인기 맛집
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

  // 식당 검색 결과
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
    () => setVisibleCount(count => count + PAGE_SIZE),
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

        <View className="flex-row items-center gap-6">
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
                  placeholderColor={
                    PALETTE[index % PALETTE.length]
                  }
                  imageUrl={item.imageUrl ?? undefined}
                  title={item.name}
                  location={item.address}
                  liked={isLiked(item.type, item.id)}
                  onToggleLike={() =>
                    toggle(item.type, item.id)
                  }
                  onAddPress={() =>
                    handleAddToPlanner(item)
                  }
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
              <FilterChip
                label={region}
                onRemove={removeRegion}
              />
            )}

            {imageOnly && (
              <FilterChip
                label="사진 있음"
                onRemove={removeImageOnly}
              />
            )}

            {sort === 'name' && (
              <FilterChip
                label="이름순"
                onRemove={removeSort}
              />
            )}

            {sort === 'popular' && (
              <FilterChip
                label="인기순"
                onRemove={removeSort}
              />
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
                  onToggleLike={() =>
                    toggle(item.type, item.id)
                  }
                  onAddPress={() =>
                    handleAddToPlanner(item)
                  }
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

      <SearchFilterModal
        visible={filterOpen}
        type="restaurant"
        region={region}
        imageOnly={imageOnly}
        sort={sort}
        onClose={() => setFilterOpen(false)}
        onApply={next => {
          setFilters(next);
          setFilterOpen(false);
        }}
      />

      {toast ? (
        <Toast key={toast.key} message={toast.message} />
      ) : null}
    </AppShell>
  );
}
