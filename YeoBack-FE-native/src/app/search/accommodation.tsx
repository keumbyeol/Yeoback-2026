import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { LazyMount } from '@/components/common/LazyMount';
import { Toast, useToast } from '@/components/common/Toast';
import { HotelCard } from '@/components/search/HotelCard';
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

const amenities = [
  { icon: 'wifi' as const, label: '무료 와이파이' },
  { icon: 'parking' as const, label: '유료 주차' },
  { icon: 'restaurant' as const, label: '레스토랑' },
];

const PALETTE = ['#4A5A6E', '#7A5A52', '#5A6E4A', '#6E4A5A'];

const LIST_TOP = 320;
const CARD_W = 685;
const CARD_H = 150;
const V_GAP = 10;
const PAGE_SIZE = 4;
const DEBOUNCE_MS = 400;

/** 숙소 이름이나 위치로만 검색 — 예전엔 체크인/체크아웃/인원/예산/편의시설 등 필터가 잔뜩
 * 있었지만 백엔드에 그 데이터(가격·등급·별점)가 없어서 아무 의미가 없었음. 식당 검색 화면과
 * 똑같이 키워드 하나로만 찾게 단순화함. */
export default function AccommodationScreen() {
  const { isLiked, toggle } = useWishlist();
  const addToPlanner = useAddToPlanner();
  const { toast, showToast } = useToast();

  const handleAddToPlanner = async (item: SearchResult) => {
    const result = await addToPlanner(item);
    if (result.ok) showToast('플래너에 추가했어요');
    else if (result.reason === 'no-planner') showToast('먼저 여행을 선택해주세요');
    else showToast('추가에 실패했어요');
  };

  const [keyword, setKeyword] = useState('');
  const [all, setAll] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  // 타이핑 멈추고 400ms 후 자동 검색 (관광지/식당 검색과 동일한 패턴)
  useEffect(() => {
    const timer = setTimeout(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await searchPlaces({ category: 'ACCOMMODATION', keyword: keyword || undefined });
          setAll(data);
          setVisibleCount(PAGE_SIZE);
        } catch (e) {
          console.error('숙소 목록 조회 실패:', e);
          setAll([]);
        } finally {
          setLoading(false);
        }
      })();
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [keyword]);

  const visible = all.slice(0, visibleCount);
  const hasMore = visibleCount < all.length;
  const moreLinkTop = LIST_TOP + visible.length * (CARD_H + V_GAP) + 10;
  const canvasHeight = useMemo(
    () => (hasMore ? moreLinkTop + 40 : LIST_TOP + visible.length * (CARD_H + V_GAP) + 60),
    [moreLinkTop, hasMore, visible.length]
  );

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <AppShell activeRoute="/search/accommodation" contentWidth={1343} contentHeight={Math.max(canvasHeight, 954)}>
      <Text style={[abs(165, 96, 320, 40), styles.title]}>숙소 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      <SearchBar
        placeholder="숙소 이름이나 위치를 검색해주세요"
        width={841}
        style={abs(165, 210)}
        value={keyword}
        onChangeText={setKeyword}
      />

      <Text style={[abs(165, 292, 300, 24)]}>
        <Text style={styles.resultLabel}>검색 결과 </Text>
        <Text style={styles.resultCount}>{loading ? '...' : `${all.length}개`}</Text>
      </Text>

      {!loading && visible.length === 0 && (
        <Text style={[abs(165, LIST_TOP, 400, 24), styles.subtitle]}>표시할 숙소가 없어요</Text>
      )}

      {visible.map((hotel, i) => (
        <LazyMount key={hotel.id} width={CARD_W} height={CARD_H} style={abs(165, LIST_TOP + i * (CARD_H + V_GAP))}>
          <HotelCard
            width={CARD_W}
            height={CARD_H}
            badge="위치 좋음"
            title={hotel.name}
            rating="4.5"
            reviewCount="-"
            location={hotel.address}
            price="-"
            amenities={amenities}
            placeholderColor={PALETTE[i % PALETTE.length]}
            imageUrl={hotel.imageUrl}
            liked={isLiked(hotel.type, hotel.id)}
            onToggleLike={() => toggle(hotel.type, hotel.id)}
            onPress={() => handleAddToPlanner(hotel)}
          />
        </LazyMount>
      ))}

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
  resultLabel: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  resultCount: { fontFamily: FontFamily.semiBold, fontSize: 18, color: Colors.primary },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};
