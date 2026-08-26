import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { LazyMount } from '@/components/common/LazyMount';
import { Toast, useToast } from '@/components/common/Toast';
import { PlaceCard } from '@/components/search/PlaceCard';
import { SearchBar } from '@/components/search/SearchBar';
import { ChevronDownIcon } from '@/components/common/SharedIcons';
import { Colors, FontFamily } from '@/constants/theme';
import { searchPlaces, type SearchResult } from '@/lib/api/search';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useAddToPlanner } from '@/lib/planner/useAddToPlanner';
import { useWishlist } from '@/lib/api/wishlist';

const PALETTE = ['#4A3226', '#6B5A3A', '#7A5C4E', '#B7A88E', '#3E4A55', '#5A6B4A'];

const CARD_W = 200;
const CARD_H = 250;
const PAGE_SIZE = 8;
const DEBOUNCE_MS = 400;

export default function RestaurantScreen() {
  const router = useRouter();
  const { isLiked, toggle } = useWishlist();
  const addToPlanner = useAddToPlanner();
  const { toast, showToast } = useToast();
  const [keyword, setKeyword] = useState('');

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    if (result.ok) showToast('플래너에 추가했어요');
    else if (result.reason === 'no-planner') showToast('먼저 여행을 선택해주세요');
    else showToast('추가에 실패했어요');
  };

  // "인기 맛집"은 검색어와 무관하게 한 번만 불러와서 고정 (검색해도 안 바뀜)
  const [popular, setPopular] = useState<SearchResult[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);

  // 검색 결과 목록 (그리드) - 검색어 바뀔 때마다 갱신
  const [results, setResults] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  // 인기 맛집: 최초 1회만
  useEffect(() => {
    (async () => {
      try {
        setPopularLoading(true);
        const data = await searchPlaces({ category: 'RESTAURANT' });
        setPopular(data.slice(0, 2));
      } catch (e) {
        console.error('인기 맛집 조회 실패:', e);
        setPopular([]);
      } finally {
        setPopularLoading(false);
      }
    })();
  }, []);

  // 검색 목록: 타이핑 멈추고 400ms 후 자동 검색
  useEffect(() => {
    const timer = setTimeout(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await searchPlaces({ category: 'RESTAURANT', keyword: keyword || undefined });
          setResults(data);
          setVisibleCount(PAGE_SIZE); // 새 검색이면 페이지 리셋
        } catch (e) {
          console.error('식당 목록 조회 실패:', e);
          setResults([]);
        } finally {
          setLoading(false);
        }
      })();
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [keyword]);

  const visibleRest = results.slice(0, visibleCount);
  const hasMore = visibleCount < results.length;

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <AppShell activeRoute="/search/restaurant" flexContent>
      <View style={styles.page}>
        <Text style={styles.title}>식당 탐색</Text>
        <Text style={styles.subtitle}>당신의 여백을 채울 장소를 찾아보세요</Text>

        <View style={styles.popularHeaderRow}>
          <View style={styles.regionRow}>
            <Text style={styles.sortLabel}>전체 지역</Text>
            <ChevronDownIcon size={14} color={Colors.primary} />
          </View>
          <Text style={styles.sectionLabel}>인기 맛집</Text>
        </View>

        {popularLoading ? (
          <Text style={styles.subtitle}>불러오는 중...</Text>
        ) : (
          <View style={styles.popularRow}>
            {popular.map((item, i) => (
              <LazyMount key={item.id} width={322} height={230}>
                <PlaceCard
                  width={322}
                  height={230}
                  imageHeight={130}
                  rank={i + 1}
                  placeholderColor={PALETTE[i % PALETTE.length]}
                  imageUrl={item.imageUrl}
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

        <SearchBar placeholder="장소 / 식당을 검색해주세요" width={841} value={keyword} onChangeText={setKeyword} />

        {loading ? (
          <Text style={styles.subtitle}>불러오는 중...</Text>
        ) : visibleRest.length === 0 ? (
          <Text style={styles.subtitle}>표시할 식당이 없어요</Text>
        ) : (
          <View style={styles.grid}>
            {visibleRest.map((item, i) => (
              <LazyMount key={item.id} width={CARD_W} height={CARD_H}>
                <PlaceCard
                  width={CARD_W}
                  height={CARD_H}
                  imageHeight={168}
                  placeholderColor={PALETTE[(i + 2) % PALETTE.length]}
                  imageUrl={item.imageUrl}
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
            <Text style={styles.loadingMore}>더 불러오는 중...</Text>
          </View>
        )}
      </View>

      {toast ? <Toast key={toast.key} message={toast.message} /> : null}
    </AppShell>
  );
}

const styles = {
  page: {
    flex: 1,
    padding: 32,
    gap: 20,
  },
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  popularHeaderRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 24,
  },
  regionRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6 },
  sortLabel: { fontFamily: FontFamily.medium, fontSize: 20, color: Colors.primary },
  sectionLabel: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  popularRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 20,
  },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 20,
    rowGap: 40,
  },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};
