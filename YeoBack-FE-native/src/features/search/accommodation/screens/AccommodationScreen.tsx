
import { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Platform,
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
import { HotelCard } from '@/features/search/accommodation/components/HotelCard';

const PALETTE = [
  '#4A5A6E',
  '#7A5A52',
  '#5A6E4A',
  '#6E4A5A',
];

const CARD_W = 685;
const CARD_H = 150;
const PAGE_SIZE = 6;
const DEBOUNCE_MS = 400;

export default function AccommodationScreen() {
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

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    showToast(result.message);
  };

  // 태그의 X 버튼으로 개별 필터 해제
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

  // 네이버 지도 열기
  const handleOpenNaverMap = async (hotel: SearchResult) => {
    const cleanHotelName = hotel.name
      .replace(/\([^)]*\)/g, '')
      .trim();

    const searchQuery = [
      cleanHotelName,
      hotel.address,
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    const encodedQuery = encodeURIComponent(searchQuery);

    const webUrl =
      `https://map.naver.com/p/search/${encodedQuery}`;

    const deepLink =
      `nmap://search?query=${encodedQuery}`;

    try {
      if (Platform.OS === 'web') {
        await Linking.openURL(webUrl);
        return;
      }

      const supported = await Linking.canOpenURL(deepLink);

      if (supported) {
        await Linking.openURL(deepLink);
        return;
      }

      await Linking.openURL(webUrl);
    } catch (error) {
      console.error('네이버 지도 열기 실패:', error);

      try {
        await Linking.openURL(webUrl);
      } catch (fallbackError) {
        console.error(
          '네이버 지도 웹 열기 실패:',
          fallbackError,
        );
        showToast('네이버 지도를 열 수 없어요.');
      }
    }
  };

  // 숙소 검색
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(() => {
      const load = async () => {
        try {
          setLoading(true);

          const data = await searchPlaces({
            type: 'ACCOMMODATION',
            keyword: keyword.trim() || undefined,
            region,
            imageOnly,
            sort,
          });

          if (cancelled) return;

          setAll(data);
          setVisibleCount(PAGE_SIZE);
        } catch (error) {
          console.error('숙소 목록 조회 실패:', error);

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
  }, [keyword, region, imageOnly, sort]);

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
    <AppShell activeRoute="/search/accommodation" flexContent>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 px-5 pb-[60px] pt-8 tablet:px-8"
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-3">
          <Text className="font-nanum text-[32px] text-text">
            숙소 탐색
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
          placeholder="숙소 이름이나 위치를 검색해주세요"
          width={searchWidth}
          value={keyword}
          onChangeText={setKeyword}
          onFilterPress={() => setFilterOpen(true)}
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

        <Text>
          <Text className="font-pretendard-regular text-[18px] text-text">
            검색 결과{' '}
          </Text>

          <Text className="font-pretendard-semibold text-[18px] text-text">
            {loading ? '...' : `${all.length}개`}
          </Text>
        </Text>

        {!loading && visible.length === 0 && (
          <Text className="py-3 font-pretendard-regular text-[16px] text-text-muted">
            표시할 숙소가 없어요
          </Text>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={isMobile}
          className="grow-0"
        >
          <View
            className="gap-[10px]"
            style={{ width: CARD_W }}
          >
            {visible.map((hotel, index) => (
              <LazyMount
                key={`${hotel.type}-${hotel.id}`}
                width={CARD_W}
                height={CARD_H}
              >
                <HotelCard
                  width={CARD_W}
                  height={CARD_H}
                  title={hotel.name}
                  location={hotel.address}
                  placeholderColor={
                    PALETTE[index % PALETTE.length]
                  }
                  imageUrl={hotel.imageUrl ?? undefined}
                  liked={isLiked(hotel.type, hotel.id)}
                  onToggleLike={() =>
                    toggle(hotel.type, hotel.id)
                  }
                  onNaverMapPress={() =>
                    handleOpenNaverMap(hotel)
                  }
                  onPress={() =>
                    handleAddToPlanner(hotel)
                  }
                />
              </LazyMount>
            ))}
          </View>
        </ScrollView>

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
        type="accommodation"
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
