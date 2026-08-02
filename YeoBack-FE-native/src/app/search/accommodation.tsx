import { Fragment, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { DatePickerField } from '@/components/common/DatePickerField';
import { GuestPickerField, type GuestCounts } from '@/components/common/GuestPickerField';
import { LazyMount } from '@/components/common/LazyMount';
import { SelectPickerField } from '@/components/common/SelectPickerField';
import { HotelCard } from '@/components/search/HotelCard';
import { CalendarIcon, ChevronDownIcon, PinIcon } from '@/components/common/SharedIcons';
import { PersonIcon, SearchIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';
import { searchPlaces, type SearchResult } from '@/lib/api/search';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const BUDGET_MIN = 50000;
const BUDGET_MAX = 1300000;
const TRACK_LEFT = 185;
const TRACK_WIDTH = 183;
const HANDLE_R = 5;

const formatWon = (v: number) => `₩ ${v.toLocaleString('ko-KR')}`;

const filterRows: { label: string; options: string[] }[] = [
  { label: '숙소 유형', options: ['호텔', '게스트하우스', '리조트', '펜션'] },
  { label: '편의 시설', options: ['무료 와이파이', '주차', '조식 포함', '수영장'] },
  { label: '숙소 등급', options: ['5성급', '4성급', '3성급 이하'] },
  { label: '이용 별점', options: ['4.5 이상', '4.0 이상', '3.5 이상'] },
];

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

const DEBOUNCE_MS = 400;
const DESTINATIONS = [
  '서울',
  '부산',
  '인천',
  '대구',
  '대전',
  '광주',
  '울산',
  '수원',
  '제주',
  '강릉',
  '춘천',
  '속초',
  '전주',
  '여수',
  '경주',
  '통영',
  '가평',
  '거제',
];

export default function AccommodationScreen() {
  const [all, setAll] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  // "여행지" — 실제 검색 API의 region 파라미터로 연동됨
  const [destination, setDestination] = useState('서울');
  // 체크인/체크아웃/인원 — 검색 API가 날짜/인원 조건을 지원하지 않아 입력만 가능
  const [checkIn, setCheckIn] = useState<Date | null>(new Date(2026, 6, 11));
  const [checkOut, setCheckOut] = useState<Date | null>(new Date(2026, 6, 15));
  const [guests, setGuests] = useState<GuestCounts>({ adults: 2, children: 0 });

  // 숙소 유형/편의시설/등급/별점 — 백엔드 검색 API가 아직 이 조건들을 지원하지 않아
  // 우선 프론트에서 선택 상태만 관리. 나중에 API가 지원하면 바로 넘기면 됨.
  const [openFilter, setOpenFilter] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, Set<string>>>({});

  const toggleOption = (rowIndex: number, option: string) => {
    setSelectedOptions((prev) => {
      const next = new Set(prev[rowIndex] ?? []);
      if (next.has(option)) next.delete(option);
      else next.add(option);
      return { ...prev, [rowIndex]: next };
    });
  };

  // 1인 예산 범위 슬라이더 — 트랙을 탭하면 더 가까운 손잡이가 그 위치로 이동
  const [budgetMin, setBudgetMin] = useState(50000);
  const [budgetMax, setBudgetMax] = useState(300000);

  const valueForX = (x: number) => {
    const ratio = Math.min(1, Math.max(0, (x - HANDLE_R) / (TRACK_WIDTH - HANDLE_R * 2)));
    const raw = BUDGET_MIN + ratio * (BUDGET_MAX - BUDGET_MIN);
    return Math.round(raw / 10000) * 10000;
  };

  const handleTrackPress = (e: { nativeEvent: { locationX: number } }) => {
    const value = valueForX(e.nativeEvent.locationX);
    const distToMin = Math.abs(value - budgetMin);
    const distToMax = Math.abs(value - budgetMax);
    if (distToMin <= distToMax) {
      setBudgetMin(Math.min(value, budgetMax));
    } else {
      setBudgetMax(Math.max(value, budgetMin));
    }
  };

  const xForValue = (v: number) => {
    const ratio = (v - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN);
    return HANDLE_R + ratio * (TRACK_WIDTH - HANDLE_R * 2);
  };

  const resetFilters = () => {
    setSelectedOptions({});
    setOpenFilter(null);
  };

  // 여행지(region) 바뀔 때마다 디바운스 후 실제 API 재조회
  useEffect(() => {
    const timer = setTimeout(() => {
      (async () => {
        try {
          setLoading(true);
          const data = await searchPlaces({ category: 'ACCOMMODATION', region: destination || undefined });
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
  }, [destination]);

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
      <SelectPickerField value={destination} options={DESTINATIONS} onChange={setDestination} style={abs(195, 236, 160, 22)} />

      <View style={[abs(420, 218, 160, 20), styles.segment]}>
        <CalendarIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>체크인</Text>
      </View>
      <DatePickerField value={checkIn} onChange={setCheckIn} style={abs(420, 236, 160, 22)} />

      <View style={[abs(645, 218, 160, 20), styles.segment]}>
        <CalendarIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>체크아웃</Text>
      </View>
      <DatePickerField value={checkOut} onChange={setCheckOut} style={abs(645, 236, 180, 22)} />

      <View style={[abs(865, 218, 200, 20), styles.segment]}>
        <PersonIcon size={12} color={Colors.primary} />
        <Text style={styles.segmentLabel}>인원</Text>
      </View>
      <GuestPickerField value={guests} onChange={setGuests} style={abs(865, 236, 220, 22)} />

      <View style={[abs(400, 208, 1, 52), { backgroundColor: Colors.primaryMuted }]} />
      <View style={[abs(625, 208, 1, 52), { backgroundColor: Colors.primaryMuted }]} />
      <View style={[abs(845, 208, 1, 52), { backgroundColor: Colors.primaryMuted }]} />

      <Pressable
        onPress={() => setDestination((d) => d.trim())}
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
      <Pressable onPress={resetFilters} style={abs(335, 322, 60, 20)}>
        <Text style={styles.resetLink}>초기화</Text>
      </Pressable>
      <View style={[abs(185, 356, 190, 1), { backgroundColor: Colors.primaryMuted }]} />

      <Text style={[abs(185, 372, 160, 20), styles.fieldLabel]}>예산 (1인 기준)</Text>
      <Text style={[abs(185, 396, 260, 22), styles.budgetValue]}>
        {formatWon(budgetMin)} - {formatWon(budgetMax)}
      </Text>
      <View
        onStartShouldSetResponder={() => true}
        onResponderGrant={handleTrackPress}
        onResponderMove={handleTrackPress}
        style={abs(TRACK_LEFT, 420, TRACK_WIDTH, 20)}
      >
        <View style={{ position: 'absolute', left: 0, top: 8, width: TRACK_WIDTH, height: 3, backgroundColor: '#E3E7EE', borderRadius: 2 }} />
        <View
          style={{
            position: 'absolute',
            left: xForValue(budgetMin),
            top: 8,
            width: Math.max(0, xForValue(budgetMax) - xForValue(budgetMin)),
            height: 3,
            backgroundColor: Colors.primary,
            borderRadius: 2,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: xForValue(budgetMin) - HANDLE_R,
            top: 5,
            width: 10,
            height: 10,
            backgroundColor: Colors.primary,
            borderRadius: 5,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: xForValue(budgetMax) - HANDLE_R,
            top: 5,
            width: 10,
            height: 10,
            backgroundColor: Colors.primary,
            borderRadius: 5,
          }}
        />
      </View>
      <Text style={[abs(185, 444, 70, 18), styles.tickLabel]}>₩50,000</Text>
      <Text style={[abs(325, 444, 60, 18), styles.tickLabel]}>₩1,300,000</Text>

      <View style={[abs(185, 476, 190, 1), { backgroundColor: Colors.primaryMuted }]} />

      {filterRows.map((row, i) => {
        const isOpen = openFilter === i;
        const selected = selectedOptions[i] ?? new Set<string>();
        return (
          <Fragment key={row.label}>
            <Pressable
              onPress={() => setOpenFilter(isOpen ? null : i)}
              style={abs(185, 508 + i * 47, 190, 20)}
            >
              <Text style={styles.fieldLabel}>
                {row.label}
                {selected.size > 0 ? ` (${selected.size})` : ''}
              </Text>
              <View style={{ position: 'absolute', left: 170, top: 2, transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
                <ChevronDownIcon size={14} color={Colors.primary} />
              </View>
            </Pressable>
            <View style={[abs(185, 490 + (i + 1) * 47, 190, 1), { backgroundColor: Colors.primaryMuted }]} />

            {isOpen && (
              <View style={[abs(185, 490 + (i + 1) * 47 + 4, 190, row.options.length * 30 + 12), styles.dropdown]}>
                {row.options.map((opt, oi) => {
                  const checked = selected.has(opt);
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => toggleOption(i, opt)}
                      style={[abs(10, 6 + oi * 30, 170, 26), { flexDirection: 'row', alignItems: 'center', gap: 8 }]}
                    >
                      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                        {checked && <Text style={styles.checkboxMark}>✓</Text>}
                      </View>
                      <Text style={styles.optionLabel}>{opt}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </Fragment>
        );
      })}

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
    </AppShell>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  segment: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 6 },
  segmentLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' },
  segmentValue: { fontFamily: FontFamily.semiBold, fontSize: 16, color: Colors.primary },
  segmentInput: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
    padding: 0,
    outlineStyle: 'none' as any,
  },
  dropdown: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 4px 12px rgba(0, 31, 97, 0.12)',
    zIndex: 20,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxMark: {
    color: Colors.white,
    fontSize: 11,
  },
  optionLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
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