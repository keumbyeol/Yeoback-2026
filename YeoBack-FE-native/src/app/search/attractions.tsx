import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { LazyMount } from '@/components/common/LazyMount';
import { Toast, useToast } from '@/components/common/Toast';
import { CategoryTabs } from '@/components/search/CategoryTabs';
import { PlaceCard } from '@/components/search/PlaceCard';
import { SearchBar } from '@/components/search/SearchBar';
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

const PALETTE = ['#2B3A55', '#5B2A22', '#2C4C6B', '#4472A8'];

// 실제 DB에 저장된 관광지 category 값 그대로 (TourAPI contentTypeId 기준 분류) — "전체" 외엔
// 이 목록에 실제로 없는 값(예: "쇼핑")은 걸러도 결과가 없을 뿐이라 뺐음
const CATEGORY_TABS = ['전체', '관광명소', '문화시설', '행사/공연/축제', '레포츠'];

const GRID_TOP = 432;
const CARD_W = 200;
const CARD_H = 250; // "+ 플래너에 추가" 링크까지 잘리지 않고 다 보이게(원래 216은 텍스트 3줄이 넘쳐서 잘렸음)
const H_GAP = 20;
const V_GAP = 40;
const COLS = 4;
const PAGE_SIZE = 4;
const DEBOUNCE_MS = 400;

export default function AttractionsScreen() {
  const router = useRouter();
  const { isLiked, toggle } = useWishlist();
  const addToPlanner = useAddToPlanner();
  const { toast, showToast } = useToast();
  const [keyword, setKeyword] = useState('');
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [all, setAll] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    if (result.ok) showToast('플래너에 추가했어요');
    else if (result.reason === 'no-planner') showToast('먼저 여행을 선택해주세요');
    else showToast('추가에 실패했어요');
  };

  // 타이핑 멈추고 400ms 후 자동 검색 (매 글자마다 요청 보내지 않도록)
  useEffect(() => {
    const timer = setTimeout(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await searchPlaces({ category: 'PLACE', keyword: keyword || undefined });
          setAll(data);
          setVisibleCount(PAGE_SIZE); // 새 검색이면 페이지 리셋
        } catch (e) {
          console.error('관광지 목록 조회 실패:', e);
          setAll([]);
        } finally {
          setLoading(false);
        }
      })();
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [keyword]);

  const selectedCategory = CATEGORY_TABS[categoryIndex];
  const filtered = selectedCategory === '전체' ? all : all.filter((item) => item.category === selectedCategory);
  const visible = filtered.slice(0, visibleCount);
  const rows = Math.ceil(visible.length / COLS) || 1;
  const moreLinkTop = GRID_TOP + rows * (CARD_H + V_GAP);
  const canvasHeight = useMemo(() => moreLinkTop + 60, [moreLinkTop]);
  const hasMore = visibleCount < filtered.length;

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <AppShell activeRoute="/search/attractions" contentWidth={1343} contentHeight={canvasHeight}>
      <Text style={[abs(165, 96, 320, 40), styles.title]}>관광지 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      <SearchBar
        placeholder="장소 / 관광지를 검색해주세요"
        width={841}
        style={abs(165, 213)}
        value={keyword}
        onChangeText={setKeyword}
        onFilterPress={() => router.push('/search/attractions-filter')}
      />

      <CategoryTabs
        items={CATEGORY_TABS}
        activeIndex={categoryIndex}
        onSelect={(i) => {
          setCategoryIndex(i);
          setVisibleCount(PAGE_SIZE);
        }}
        style={abs(165, 333, 860)}
      />

      {loading ? (
        <Text style={[abs(165, GRID_TOP, 400, 24), styles.subtitle]}>불러오는 중...</Text>
      ) : visible.length === 0 ? (
        <Text style={[abs(165, GRID_TOP, 400, 24), styles.subtitle]}>표시할 장소가 없어요</Text>
      ) : (
        visible.map((item, i) => {
          const row = Math.floor(i / COLS);
          const col = i % COLS;
          return (
            <LazyMount
              key={item.id}
              width={CARD_W}
              height={CARD_H}
              style={abs(165 + col * (CARD_W + H_GAP), GRID_TOP + row * (CARD_H + V_GAP))}
            >
              <PlaceCard
                width={CARD_W}
                height={CARD_H}
                imageHeight={168}
                placeholderColor={PALETTE[i % PALETTE.length]}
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
  moreLink: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};