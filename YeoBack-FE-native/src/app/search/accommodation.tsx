import { Fragment, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { LazyMount } from '@/components/common/LazyMount';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { HotelCard } from '@/components/search/HotelCard';
import { CalendarIcon, ChevronDownIcon, PinIcon } from '@/components/common/SharedIcons';
import { PersonIcon, SearchIcon } from '@/components/search/icons';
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

const filterRows = ['숙소 유형', '편의 시설', '숙소 등급', '이용 별점'];

const PALETTE = ['#4A5A6E', '#7A5A52', '#5A6E4A', '#6E4A5A'];

const amenities = [
  { icon: 'wifi' as const, label: '무료 와이파이' },
  { icon: 'parking' as const, label: '유료 주차' },
  { icon: 'restaurant' as const, label: '레스토랑' },
];

const LIST_TOP = 338;
const CARD_W = 685;
const CARD_H = 150;
const V_GAP = 10;
const PAGE_SIZE = 4;

export default function AccommodationScreen() {
  const [all, setAll] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await searchPlaces({ category: 'ACCOMMODATION' });
        setAll(data);
      } catch (e) {
        console.error('숙소 목록 조회 실패:', e);
        setAll([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const visible = all.slice(0, visibleCount);
  const hasMore = visibleCount < all.length;
  const moreLinkTop = LIST_TOP + visible.length * (CARD_H + V_GAP) + 10;
  const canvasHeight = useMemo(
    () => CONTENT_TOP + (hasMore ? moreLinkTop + 40 : LIST_TOP + visible.length * (CARD_H + V_GAP) + 60),
    [moreLinkTop, hasMore, visible.length]
  );

  const sentinelRef = useInfiniteScroll(hasMore, () => setVisibleCount((c) => c + PAGE_SIZE));

  return (
    <ScreenCanvas width={1655} height={Math.max(canvasHeight, 1050)}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/search/accommodation" />

      <Text style={[abs(165, 96, 320, 40), styles.title]}>숙소 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      <View
        style={[
          abs(165, 196, 958, 68),
          { backgroundColor: Colors.white, borderRadius: 12, boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.08)' },
        ]}
      />
      <View style={[abs(195, 218, 160, 20), styles.segment]}>
        <PinIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>여행지</Text>
      </View>
      <Text style={[abs(195, 236, 160, 20), styles.segmentValue]}>서울</Text>

      <View style={[abs(420, 218, 160, 20), styles.segment]}>
        <CalendarIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>체크인</Text>
      </View>
      <Text style={[abs(420, 236, 160, 20), styles.segmentValue]}>2026.07.11(토)</Text>

      <View style={[abs(645, 218, 160, 20), styles.segment]}>
        <CalendarIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>체크아웃</Text>
      </View>
      <Text style={[abs(645, 236, 180, 20), styles.segmentValue]}>2026.07.15(수)</Text>

      <View style={[abs(865, 218, 200, 20), styles.segment]}>
        <PersonIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>인원</Text>
      </View>
      <Text style={[abs(865, 236, 220, 20), styles.segmentValue]}>성인 2명, 어린이 0명</Text>

      <View style={[abs(400, 208, 1, 52), { backgroundColor: Colors.primaryMuted }]} />
      <View style={[abs(625, 208, 1, 52), { backgroundColor: Colors.primaryMuted }]} />
      <View style={[abs(845, 208, 1, 52), { backgroundColor: Colors.primaryMuted }]} />

      <Pressable
        style={[
          abs(1065, 206, 48, 48),
          { backgroundColor: '#EAF2FF', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
        ]}
      >
        <SearchIcon size={20} color={Colors.primary} />
      </Pressable>

      <View
        style={[
          abs(165, 303, 223, 390),
          { backgroundColor: Colors.white, borderRadius: 10, borderWidth: 1, borderColor: Colors.primaryMuted },
        ]}
      />
      <Text style={[abs(185, 320, 100, 24), styles.panelTitle]}>필터</Text>
      <Text style={[abs(335, 322, 60, 20), styles.resetLink]}>초기화</Text>
      <View style={[abs(185, 356, 190, 1), { backgroundColor: Colors.primaryMuted }]} />

      <Text style={[abs(185, 372, 160, 20), styles.fieldLabel]}>예산 (1인 기준)</Text>
      <Text style={[abs(185, 396, 200, 22), styles.budgetValue]}>₩ 50,000 - ₩ 300,000</Text>
      <View style={[abs(185, 430, 183, 3), { backgroundColor: '#E3E7EE', borderRadius: 2 }]} />
      <View style={[abs(205, 430, 90, 3), { backgroundColor: Colors.primary, borderRadius: 2 }]} />
      <View style={[abs(201, 425, 10, 10), { backgroundColor: Colors.primary, borderRadius: 5 }]} />
      <View style={[abs(291, 425, 10, 10), { backgroundColor: Colors.primary, borderRadius: 5 }]} />
      <Text style={[abs(185, 444, 70, 18), styles.tickLabel]}>₩50,000</Text>
      <Text style={[abs(325, 444, 60, 18), styles.tickLabel]}>₩1,300,000</Text>

      <View style={[abs(185, 476, 190, 1), { backgroundColor: Colors.primaryMuted }]} />

      {filterRows.map((label, i) => (
        <Fragment key={label}>
          <Text style={[abs(185, 508 + i * 47, 140, 20), styles.fieldLabel]}>{label}</Text>
          <View style={abs(355, 510 + i * 47, 14, 14)}>
            <ChevronDownIcon size={14} color={Colors.primary} />
          </View>
          <View style={[abs(185, 490 + (i + 1) * 47, 190, 1), { backgroundColor: Colors.primaryMuted }]} />
        </Fragment>
      ))}

      <Text style={[abs(440, 300, 300, 28)]}>
        <Text style={styles.resultLabel}>검색 결과 </Text>
        <Text style={styles.resultCount}>{loading ? '...' : `${all.length}개`}</Text>
      </Text>

      {!loading && visible.length === 0 && (
        <Text style={[abs(440, LIST_TOP, 400, 24), styles.subtitle]}>표시할 숙소가 없어요</Text>
      )}

      {visible.map((hotel, i) => (
        <LazyMount key={hotel.id} width={CARD_W} height={CARD_H} style={abs(440, LIST_TOP + i * (CARD_H + V_GAP))}>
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
          />
        </LazyMount>
      ))}

      {hasMore && (
        <View ref={sentinelRef} style={abs(440, moreLinkTop, 220, 24)}>
          <Text style={styles.loadingMore}>더 불러오는 중...</Text>
        </View>
      )}
    </ScreenCanvas>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  segment: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6 },
  segmentLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' },
  segmentValue: { fontFamily: FontFamily.semiBold, fontSize: 16, color: Colors.primary },
  panelTitle: { fontFamily: FontFamily.semiBold, fontSize: 18, color: Colors.primary },
  resetLink: { fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' },
  fieldLabel: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  budgetValue: { fontFamily: FontFamily.semiBold, fontSize: 15, color: Colors.primary },
  tickLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: '#8A8A8A' },
  resultLabel: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  resultCount: { fontFamily: FontFamily.semiBold, fontSize: 18, color: Colors.primary },
  moreLink: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  loadingMore: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};