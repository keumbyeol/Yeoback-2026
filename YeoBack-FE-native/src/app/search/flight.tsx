import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { BookingSiteCard } from '@/components/search/BookingSiteCard';
import { DatePickerField } from '@/components/common/DatePickerField';
import { GuestPickerField, type GuestCounts } from '@/components/common/GuestPickerField';
import { SelectPickerField } from '@/components/common/SelectPickerField';
import { CalendarIcon, PinIcon } from '@/components/common/SharedIcons';
import { CheckboxIcon, PersonIcon, SearchIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

// 직접 입력하던 출발지/도착지를 주요 도시 중에서 고르는 방식으로 바꿈
const CITIES = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '수원', '강릉', '춘천', '전주', '여수', '경주', '목포'];

const shortDate = (d: Date) =>
  `${String(d.getFullYear()).slice(2)}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

// 일본 여행 기준일 때 쓰던 항공사/해외 항공권 사이트 목록 — 국내 여행으로 바뀌면서
// 버스/기차 예매처로 교체함
const bookingSites: { brand: string; color: string; url: string; fontSize?: number }[] = [
  { brand: '레츠코레일', color: '#003876', fontSize: 16, url: 'https://www.letskorail.com' },
  { brand: 'SRT', color: '#7A2E8C', url: 'https://etk.srail.kr' },
  { brand: '버스타고', color: '#1A73C7', url: 'https://www.bustago.or.kr' },
  { brand: 'KOBUS', color: '#E4002B', url: 'https://www.kobus.co.kr' },
  { brand: '티머니GO', color: '#2E8B57', url: 'https://www.tmoney.co.kr' },
  { brand: '카카오 T', color: '#3A1D1D', fontSize: 18, url: 'https://www.kakaocorp.com/page/service/service/KakaoTmap' },
  { brand: 'Trip.com', color: '#1A73C7', url: 'https://www.trip.com' },
  { brand: 'klook', color: '#1A1A1A', url: 'https://www.klook.com' },
];

export default function TransitScreen() {
  const [from, setFrom] = useState('서울');
  const [to, setTo] = useState('부산');
  const [goDate, setGoDate] = useState<Date | null>(null);
  const [returnDate, setReturnDate] = useState<Date | null>(null);
  const [guests, setGuests] = useState<GuestCounts>({ adults: 1, children: 0 });
  const [tripType, setTripType] = useState<'round' | 'oneway'>('round');

  // 실제 요금 조회는 담당자가 API 붙일 예정이라 여기서는 아직 자리만 잡아둠
  const handleSearch = () => {
    console.log('bus/train search', { from, to, goDate, returnDate, guests, tripType });
  };

  return (
    <AppShell activeRoute="/search/flight" contentWidth={1343} contentHeight={954}>
      <Text style={[abs(165, 96, 320, 40), styles.title]}>버스·기차 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 시작할 방법을 찾아보세요</Text>

      <Text style={[abs(165, 203, 100, 22), styles.panelHeading]}>검색</Text>

      {/* Left search panel background */}
      <View
        style={[
          abs(165, 230, 183, 225),
          { backgroundColor: Colors.white, borderRadius: 8, borderWidth: 1, borderColor: Colors.primaryMuted },
        ]}
      />
      {/* 출발지/도착지 — 직접 입력 대신 주요 도시 중에서 고르게 함 */}
      <View style={[abs(179, 246, 155, 20), styles.searchRow]}>
        <PinIcon size={13} color={Colors.primary} />
        <SelectPickerField value={from} options={CITIES} onChange={setFrom} style={{ flex: 1 }} />
      </View>
      <View style={[abs(165, 275, 183, 1), { backgroundColor: Colors.primaryMuted }]} />

      <View style={[abs(179, 291, 155, 20), styles.searchRow]}>
        <PinIcon size={13} color={Colors.primary} />
        <SelectPickerField value={to} options={CITIES} onChange={setTo} style={{ flex: 1 }} />
      </View>
      <View style={[abs(165, 320, 183, 1), { backgroundColor: Colors.primaryMuted }]} />

      <View style={[abs(179, 336, 155, 20), styles.searchRow]}>
        <CalendarIcon size={13} color={Colors.primary} />
        <DatePickerField value={goDate} onChange={setGoDate} formatLabel={shortDate} placeholder="가는 날" style={{ flex: 1 }} />
      </View>
      <View style={[abs(165, 365, 183, 1), { backgroundColor: Colors.primaryMuted }]} />

      <View style={[abs(179, 381, 155, 20), styles.searchRow]}>
        <CalendarIcon size={13} color={Colors.primary} />
        <DatePickerField
          value={returnDate}
          onChange={setReturnDate}
          formatLabel={shortDate}
          placeholder="오는 날"
          style={{ flex: 1 }}
        />
      </View>
      <View style={[abs(165, 410, 183, 1), { backgroundColor: Colors.primaryMuted }]} />

      <View style={[abs(179, 426, 155, 20), styles.searchRow]}>
        <PersonIcon size={13} color={Colors.primary} />
        <GuestPickerField value={guests} onChange={setGuests} style={{ flex: 1 }} />
      </View>

      <Pressable style={abs(179, 468, 16, 16)} onPress={() => setTripType('round')}>
        <CheckboxIcon size={16} color={Colors.primary} checked={tripType === 'round'} />
      </Pressable>
      <Text style={[abs(200, 468, 40, 18), styles.searchRowLabel]}>왕복</Text>
      <Pressable style={abs(275, 468, 16, 16)} onPress={() => setTripType('oneway')}>
        <CheckboxIcon size={16} color={Colors.primary} checked={tripType === 'oneway'} />
      </Pressable>
      <Text style={[abs(296, 468, 40, 18), styles.searchRowLabel]}>편도</Text>

      <Pressable
        onPress={handleSearch}
        style={[
          abs(165, 503, 183, 37),
          {
            backgroundColor: '#EAF2FF',
            borderRadius: 8,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          },
        ]}
      >
        <SearchIcon size={15} color={Colors.primary} />
        <Text style={styles.searchButtonLabel}>검색</Text>
      </Pressable>

      <Text style={[abs(165, 565, 320, 28), styles.sectionHeading]}>예약 사이트 모아보기</Text>
      <Text style={[abs(165, 597, 400, 22), styles.sectionSubtitle]}>사이트를 통해 금액을 비교하고 예약하세요.</Text>

      {bookingSites.map((site, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return (
          <BookingSiteCard
            key={site.brand}
            brand={site.brand}
            color={site.color}
            url={site.url}
            fontSize={site.fontSize ?? 21}
            width={210}
            height={100}
            style={abs(165 + col * 242, 632 + row * 130)}
          />
        );
      })}
    </AppShell>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  panelHeading: { fontFamily: FontFamily.semiBold, fontSize: 17, color: Colors.primary },
  searchRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  searchRowLabel: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.primary },
  searchButtonLabel: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  sectionHeading: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  sectionSubtitle: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};
