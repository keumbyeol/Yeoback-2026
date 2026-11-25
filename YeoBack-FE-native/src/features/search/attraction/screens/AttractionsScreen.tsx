
import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { searchPlaces, type SearchResult } from '@/api/search';
import { useWishlist } from '@/api/wishlist';
import { AppShell } from '@/common/components/layout/AppShell';
import { LazyMount } from '@/common/components/LazyMount';
import { Toast, useToast } from '@/common/components/feedback/Toast';
import { SearchBar } from '@/features/search/common/components/SearchBar';
import { SearchSwitcher } from '@/features/search/common/components/SearchSwitcher';
import SearchFilterModal, {
  type SearchFilterValues,
} from '@/features/search/common/components/SearchFilterModal';
import { FilterChip } from '@/features/search/common/components/FilterChip';
import { useInfiniteScroll } from '@/common/hooks/useInfiniteScroll';
import { useAddToPlanner } from '@/features/planner/hooks/useAddToPlanner';
import { CategoryTabs } from '@/features/search/common/components/CategoryTabs';
import { PlaceCard } from '@/features/search/common/components/PlaceCard';

const PALETTE = [
  '#2B3A55',
  '#5B2A22',
  '#2C4C6B',
  '#4472A8',
];

const CATEGORY_TABS = [
  '전체',
  '관광명소',
  '문화시설',
  '행사/공연/축제',
  '레포츠',
];

const CARD_W = 200;
const CARD_H = 250;
const PAGE_SIZE = 8;
const DEBOUNCE_MS = 400;

export default function AttractionsScreen() {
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

  const [filterOpen, setFilterOpen] = useState(false);

  const [filters, setFilters] = useState<SearchFilterValues>({
    region: '',
    imageOnly: false,
    sort: 'default',
  });

  const { region: selectedRegion, imageOnly, sort } = filters;
  const region = selectedRegion || undefined;

  const [keyword, setKeyword] = useState('');
  const [all, setAll] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  const [categoryIndex, setCategoryIndex] = useState(0);

  const selectedCategory = CATEGORY_TABS[categoryIndex];
  const placeCategory =
    selectedCategory === '전체'
      ? undefined
      : selectedCategory;

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    showToast(result.message);
  };

  // 개별 필터 해제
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

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(() => {
      const load = async () => {
        try {
          setLoading(true);

          const data = await searchPlaces({
            type: 'PLACE',
            keyword: keyword || undefined,
            region,
            placeCategory,
            imageOnly,
            sort,
          });

          if (cancelled) return;

          setAll(data);
          setVisibleCount(PAGE_SIZE);
        } catch (error) {
          console.error('관광지 목록 조회 실패:', error);

          if (!cancelled) {
            setAll([]);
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
  }, [keyword, region, placeCategory, imageOnly, sort]);

  const visible = useMemo(
    () => all.slice(0, visibleCount),
    [all, visibleCount],
  );

  const hasMore = visibleCount < all.length;

  const sentinelRef = useInfiniteScroll(
    hasMore,
    () => setVisibleCount(count => count + PAGE_SIZE),
  );

  return (
    <AppShell activeRoute="/search/attractions" flexContent>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-5 pb-[60px] pt-8 tablet:px-8"
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-3">
          <Text className="font-nanum text-[32px] text-text">
            관광지 탐색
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

        <SearchBar
          placeholder="장소 / 관광지를 검색해주세요"
          width={searchWidth}
          value={keyword}
          onChangeText={setKeyword}
          onFilterPress={() => setFilterOpen(true)}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="grow-0"
        >
          <CategoryTabs
            items={CATEGORY_TABS}
            activeIndex={categoryIndex}
            onSelect={index => {
              setCategoryIndex(index);
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </ScrollView>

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
        ) : visible.length === 0 ? (
          <Text className="font-pretendard-regular text-[18px] text-text">
            표시할 장소가 없어요
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-x-5 gap-y-10">
            {visible.map((item, index) => (
              <LazyMount
                key={`${item.type}-${item.id}`}
                width={CARD_W}
                height={CARD_H}
              >
                <PlaceCard
                  placeType="place"
                  width={CARD_W}
                  height={CARD_H}
                  imageHeight={168}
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
        type="attraction"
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
