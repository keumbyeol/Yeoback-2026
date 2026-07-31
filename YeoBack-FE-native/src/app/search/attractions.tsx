import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { LazyMount } from '@/components/common/LazyMount';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { CategoryTabs } from '@/components/search/CategoryTabs';
import { PlaceCard } from '@/components/search/PlaceCard';
import { SearchBar } from '@/components/search/SearchBar';
import { Colors, FontFamily } from '@/constants/theme';
import { searchPlaces, type SearchResult } from '@/lib/api/search';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

const CONTENT_LEFT = 313;
const CONTENT_TOP = 96;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: CONTENT_LEFT + left,
  top: CONTENT_TOP + top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const PALETTE = ['#2B3A55', '#5B2A22', '#2C4C6B', '#4472A8'];

const GRID_TOP = 432;
const CARD_W = 200;
const CARD_H = 216;
const H_GAP = 20;
const V_GAP = 40;
const COLS = 4;
const PAGE_SIZE = 4;
const DEBOUNCE_MS = 400;

export default function AttractionsScreen() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [all, setAll] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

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

  const visible = all.slice(0, visibleCount);
  const rows = Math.ceil(visible.length / COLS) || 1;
  const moreLinkTop = GRID_TOP + rows * (CARD_H + V_GAP);
  const canvasHeight = useMemo(() => CONTENT_TOP + moreLinkTop + 60, [moreLinkTop]);
  const hasMore = visibleCount < all.length;

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <ScreenCanvas width={1655} height={canvasHeight}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/search/attractions" />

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

      <CategoryTabs items={['전체', '인기', '자연', '역사', '문화', '쇼핑', '체험']} style={abs(165, 333, 860)} />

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
                onPress={() => router.push(`/search/place/${item.id}?type=${item.type}` as any)}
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
    </ScreenCanvas>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  moreLink: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};