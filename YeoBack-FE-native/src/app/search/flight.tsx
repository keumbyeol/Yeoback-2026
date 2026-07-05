import { Fragment } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { BookingSiteCard } from '@/components/search/BookingSiteCard';
import { CalendarIcon, ClockIcon, PinIcon } from '@/components/common/SharedIcons';
import { CheckboxIcon, PersonIcon, PlaneIcon, SearchIcon } from '@/components/search/icons';
import { Colors, FontFamily } from '@/constants/theme';

const CONTENT_LEFT = 313;
const CONTENT_TOP = 96;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: CONTENT_LEFT + left,
  top: CONTENT_TOP + top,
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

const bookingSites: { brand: string; color: string; fontSize?: number }[] = [
  { brand: 'Trip.com', color: '#1A73C7' },
  { brand: 'ASIANA AIRLINES', color: '#3A3A3A', fontSize: 13 },
  { brand: 'KOREAN AIR', color: '#003876', fontSize: 16 },
  { brand: 'klook', color: '#1A1A1A' },
  { brand: 'Skyscanner', color: '#0770E3', fontSize: 18 },
  { brand: 'yanolja', color: '#E6007E' },
  { brand: 'Expedia', color: '#2B2B2B', fontSize: 18 },
  { brand: "t'way", color: '#E4002B' },
];

export default function FlightScreen() {
  return (
    <ScreenCanvas width={1655} height={1050}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/search/flight" />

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
            <Text style={styles.searchRowLabel}>{row.label}</Text>
          </View>
          {i > 0 && <View style={[abs(165, 230 + i * 45, 183, 1), { backgroundColor: Colors.primaryMuted }]} />}
        </Fragment>
      ))}

      <View style={[abs(179, 468, 16, 16)]}>
        <CheckboxIcon size={16} color={Colors.primary} />
      </View>
      <Text style={[abs(200, 468, 40, 18), styles.searchRowLabel]}>왕복</Text>
      <View style={[abs(275, 468, 16, 16)]}>
        <CheckboxIcon size={16} color={Colors.primary} />
      </View>
      <Text style={[abs(296, 468, 40, 18), styles.searchRowLabel]}>편도</Text>

      <Pressable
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
            fontSize={site.fontSize ?? 21}
            width={210}
            height={100}
            style={abs(165 + col * 242, 632 + row * 130)}
          />
        );
      })}
    </ScreenCanvas>
  );
}

const styles = {
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  panelHeading: { fontFamily: FontFamily.semiBold, fontSize: 17, color: Colors.primary },
  searchRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  searchRowLabel: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.primary },
  searchButtonLabel: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.primary },
  fareLabel: { fontFamily: FontFamily.medium, fontSize: 16, color: Colors.primary },
  farePrice: { fontFamily: FontFamily.bold, fontSize: 32, color: Colors.primary },
  fareNote: { fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' },
  sectionHeading: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  sectionSubtitle: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
};
