import { useEffect, useMemo, useState } from 'react';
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

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const PALETTE = ['#4A3226', '#6B5A3A', '#7A5C4E', '#B7A88E', '#3E4A55', '#5A6B4A'];

const GRID_TOP = 670;
const CARD_W = 200;
const CARD_H = 250; // "+ 플래너에 추가" 링크까지 잘리지 않고 다 보이게(원래 216은 텍스트 3줄이 넘쳐서 잘렸음)
const H_GAP = 29;
const V_GAP = 40;
const COLS = 4;
const PAGE_SIZE = 4;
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
  const rows = Math.ceil(visibleRest.length / COLS) || 1;
  const moreLinkTop = GRID_TOP + rows * (CARD_H + V_GAP);
  const canvasHeight = useMemo(() => moreLinkTop + 60, [moreLinkTop]);
  const hasMore = visibleCount < results.length;

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <AppShell activeRoute="/search/restaurant" contentWidth={1343} contentHeight={canvasHeight}>
      <Text style={[abs(165, 96, 320, 40), styles.title]}>식당 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      <View style={[abs(165, 218, 130, 28), { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
        <Text style={styles.sortLabel}>전체 지역</Text>
        <ChevronDownIcon size={14} color={Colors.primary} />
      </View>
      <Text style={[abs(340, 218, 160, 28), styles.sectionLabel]}>인기 맛집</Text>

      {popularLoading ? (
        <Text style={[abs(165, 272, 400, 24), styles.subtitle]}>불러오는 중...</Text>
      ) : (
        popular.map((item, i) => (
          <LazyMount key={item.id} width={322} height={230} style={abs(157 + i * 393, 272)}>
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
        ))
      )}

      <SearchBar
        placeholder="장소 / 식당을 검색해주세요"
        width={841}
        style={abs(165, 578)}
        value={keyword}
        onChangeText={setKeyword}
        onFilterPress={() => router.push('/search/restaurant-filter')}
      />

      {loading ? (
        <Text style={[abs(165, GRID_TOP, 400, 24), styles.subtitle]}>불러오는 중...</Text>
      ) : visibleRest.length === 0 ? (
        <Text style={[abs(165, GRID_TOP, 400, 24), styles.subtitle]}>표시할 식당이 없어요</Text>
      ) : (
        visibleRest.map((item, i) => {
          const row = Math.floor(i / COLS);
          const col = i % COLS;
          return (
            <LazyMount
              key={item.id}
              width={CARD_W}
              height={CARD_H}
              style={abs(157 + col * (CARD_W + H_GAP), GRID_TOP + row * (CARD_H + V_GAP))}
            >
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
          );
        })
      )}

      {hasMore && (
        <View ref={sentinelRef} style={abs(165, moreLinkTop, 220, 24)}>
          <Text style={styles.loadingMore}>더 불러오는 중...</Text>
        </View>
      )}

      {toast ? <Toast key={toast.key} message={toast.message} /> : null}
    </AppShell>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  sortLabel: { fontFamily: FontFamily.medium, fontSize: 20, color: Colors.primary },
  sectionLabel: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  moreLink: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};