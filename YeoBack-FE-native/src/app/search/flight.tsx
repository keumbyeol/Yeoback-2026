import { Fragment, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { BookingSiteCard } from '@/components/search/BookingSiteCard';
import { CalendarIcon, ClockIcon, PinIcon } from '@/components/common/SharedIcons';
import { CheckboxIcon, PersonIcon, PlaneIcon, SearchIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const searchRows = [
  { label: '출발지', icon: PinIcon },
  { label: '도착지', icon: PinIcon },
  { label: '가는 날', icon: CalendarIcon },
  { label: '오는 날', icon: CalendarIcon },
  { label: '탑승객', icon: PersonIcon },
];

const bookingSites: { brand: string; color: string; url: string; fontSize?: number }[] = [
  { brand: 'Trip.com', color: '#1A73C7', url: 'https://www.trip.com' },
  { brand: 'ASIANA AIRLINES', color: '#3A3A3A', fontSize: 13, url: 'https://flyasiana.com' },
  { brand: 'KOREAN AIR', color: '#003876', fontSize: 16, url: 'https://www.koreanair.com' },
  { brand: 'klook', color: '#1A1A1A', url: 'https://www.klook.com' },
  { brand: 'Skyscanner', color: '#0770E3', fontSize: 18, url: 'https://www.skyscanner.co.kr' },
  { brand: 'yanolja', color: '#E6007E', url: 'https://www.yanolja.com' },
  { brand: 'Expedia', color: '#2B2B2B', fontSize: 18, url: 'https://www.expedia.co.kr' },
  { brand: "t'way", color: '#E4002B', url: 'https://www.twayair.com' },
];

export default function FlightScreen() {
  const [fieldValues, setFieldValues] = useState(['', '', '', '', '']);
  const [tripType, setTripType] = useState<'round' | 'oneway'>('round');

  const updateField = (index: number, value: string) => {
    setFieldValues((prev) => prev.map((v, i) => (i === index ? value : v)));
  };

  const isSearchDisabled = !fieldValues[0].trim() || !fieldValues[1].trim();

  const handleSearch = () => {
    if (isSearchDisabled) return;
    // 실제 검색/API 연동은 추후 담당자가 구현합니다.
    console.log('flight search', { ...fieldValues, tripType });
  };

  return (
    <AppShell activeRoute="/search/flight" contentWidth={1343} contentHeight={954}>
      <Text style={[abs(165, 96, 320, 40), styles.title]}>항공권 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 시작할 방법을 찾아보세요</Text>

      <Text style={[abs(165, 203, 100, 22), styles.panelHeading]}>검색</Text>

      {/* Left search panel background */}
      <View
        style={[
          abs(165, 230, 183, 225),
          { backgroundColor: Colors.white, borderRadius: 8, borderWidth: 1, borderColor: Colors.primaryMuted },
        ]}
      />
      {searchRows.map((row, i) => (
        <Fragment key={row.label}>
          <View style={[abs(179, 230 + i * 45 + 16, 155, 20), styles.searchRow]}>
            <row.icon size={13} color={Colors.primary} />
            <TextInput
              value={fieldValues[i]}
              onChangeText={(text) => updateField(i, text)}
              placeholder={row.label}
              placeholderTextColor={Colors.primaryMuted}
              style={styles.searchRowInput}
            />
          </View>
          {i > 0 && <View style={[abs(165, 230 + i * 45, 183, 1), { backgroundColor: Colors.primaryMuted }]} />}
        </Fragment>
      ))}

      <Pressable style={abs(179, 468, 16, 16)} onPress={() => setTripType('round')}>
        <CheckboxIcon size={16} color={Colors.primary} checked={tripType === 'round'} />
      </Pressable>
      <Text style={[abs(200, 468, 40, 18), styles.searchRowLabel]}>왕복</Text>
      <Pressable style={abs(275, 468, 16, 16)} onPress={() => setTripType('oneway')}>
        <CheckboxIcon size={16} color={Colors.primary} checked={tripType === 'oneway'} />
      </Pressable>
      <Text style={[abs(296, 468, 40, 18), styles.searchRowLabel]}>편도</Text>

      <Pressable
        disabled={isSearchDisabled}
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
          isSearchDisabled && { opacity: 0.5 },
        ]}
      >
        <SearchIcon size={15} color={Colors.primary} />
        <Text style={styles.searchButtonLabel}>검색</Text>
      </Pressable>

      {/* Today's lowest fare card */}
      <View
        style={[
          abs(378, 222, 705, 150),
          { borderWidth: 2, borderColor: Colors.primary, borderRadius: 12, backgroundColor: Colors.white },
        ]}
      />
      <View style={[abs(403, 248, 200, 24), styles.searchRow]}>
        <PlaneIcon size={18} color={Colors.primary} />
        <Text style={styles.fareLabel}>오늘의 최저가</Text>
      </View>
      <Text style={[abs(403, 278, 300, 40), styles.farePrice]}>₩ 237,400</Text>
      <View style={[abs(403, 340, 380, 20), styles.searchRow]}>
        <ClockIcon size={14} color="#8A8A8A" />
        <Text style={styles.fareNote}>업데이트는 하루 한 번 이루어집니다.</Text>
      </View>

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
  searchRowInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    padding: 0,
    outlineStyle: 'none' as any,
  },
  searchButtonLabel: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  fareLabel: { fontFamily: FontFamily.medium, fontSize: 16, color: Colors.primary },
  farePrice: { fontFamily: FontFamily.bold, fontSize: 32, color: Colors.primary },
  fareNote: { fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' },
  sectionHeading: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  sectionSubtitle: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};
