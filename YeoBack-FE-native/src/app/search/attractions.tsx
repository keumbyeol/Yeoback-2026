import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { LazyMount } from '@/components/common/LazyMount';
import { Toast, useToast } from '@/components/common/Toast';
import { CategoryTabs } from '@/components/search/CategoryTabs';
import { PlaceCard } from '@/components/search/PlaceCard';
import { SearchBar } from '@/components/search/SearchBar';
import { Colors, FontFamily } from '@/constants/theme';
import { searchPlaces, type SearchResult } from '@/api/search';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useAddToPlanner } from '@/lib/planner/useAddToPlanner';
import { useWishlist } from '@/api/wishlist';

const PALETTE = ['#2B3A55', '#5B2A22', '#2C4C6B', '#4472A8'];

const CATEGORY_TABS = ['전체', '관광명소', '문화시설', '행사/공연/축제', '레포츠'];

const CARD_W = 200;
const CARD_H = 250;
const PAGE_SIZE = 8;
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

  useEffect(() => {
    const timer = setTimeout(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await searchPlaces({ category: 'PLACE', keyword: keyword || undefined });
          setAll(data);
          setVisibleCount(PAGE_SIZE);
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
  const hasMore = visibleCount < filtered.length;

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <AppShell activeRoute="/search/attractions" flexContent>
      <ScrollView style={styles.fill} contentContainerStyle={styles.page}>
        <Text style={styles.title}>관광지 탐색</Text>
        <Text style={styles.subtitle}>당신의 여백을 채울 장소를 찾아보세요</Text>

        <SearchBar
          placeholder="장소 / 관광지를 검색해주세요"
          width={841}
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
        />

        {loading ? (
          <Text style={styles.subtitle}>불러오는 중...</Text>
        ) : visible.length === 0 ? (
          <Text style={styles.subtitle}>표시할 장소가 없어요</Text>
        ) : (
          <View style={styles.grid}>
            {visible.map((item, i) => (
              <LazyMount key={item.id} width={CARD_W} height={CARD_H}>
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
            ))}
          </View>
        )}

        {hasMore && (
          <View ref={sentinelRef}>
            <Text style={styles.loadingMore}>더 불러오는 중...</Text>
          </View>
        )}
      </ScrollView>

      {toast ? <Toast key={toast.key} message={toast.message} /> : null}
    </AppShell>
  );
}

const styles = {
  fill: { flex: 1 },
  page: {
    padding: 32,
    gap: 20,
  },
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 20,
    rowGap: 40,
  },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};