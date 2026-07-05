import { Fragment } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { HotelCard } from '@/components/search/HotelCard';
import { CalendarIcon, ChevronDownIcon, PinIcon } from '@/components/common/SharedIcons';
import { PersonIcon, SearchIcon } from '@/components/search/icons';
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

const filterRows = ['숙소 유형', '편의 시설', '숙소 등급', '이용 별점'];

const hotels = [
  {
    badge: '위치 좋음',
    title: '아사쿠사 토부 호텔',
    rating: '4.5',
    reviewCount: '1.3천',
    location: '도쿄도 다이토구 아사쿠사',
    price: '₩ 138,000',
    color: '#4A5A6E',
  },
  {
    badge: '위치 좋음',
    title: '호텔 선루트 플라자 신주쿠',
    rating: '4.2',
    reviewCount: '4.7천',
    location: '도쿄도 신주쿠구',
    price: '₩ 138,000',
    color: '#7A5A52',
  },
];

const amenities = [
  { icon: 'wifi' as const, label: '무료 와이파이' },
  { icon: 'parking' as const, label: '유료 주차' },
  { icon: 'restaurant' as const, label: '레스토랑' },
];

export default function AccommodationScreen() {
  return (
    <ScreenCanvas width={1655} height={1050}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/search/accommodation" />

      <Text style={[abs(165, 96, 320, 40), styles.title]}>숙소 탐색</Text>
      <Text style={[abs(165, 146, 420, 24), styles.subtitle]}>당신의 여백을 채울 장소를 찾아보세요</Text>

      {/* Search/filter bar (background box, drawn under the flat siblings below) */}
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
      <Text style={[abs(195, 236, 160, 20), styles.segmentValue]}>도쿄</Text>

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

      {/* Filter panel (background box, drawn under the flat siblings below) */}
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
        <Text style={styles.resultCount}>122개</Text>
      </Text>

      {hotels.map((hotel, i) => (
        <HotelCard
          key={hotel.title}
          width={685}
          height={150}
          badge={hotel.badge}
          title={hotel.title}
          rating={hotel.rating}
          reviewCount={hotel.reviewCount}
          location={hotel.location}
          price={hotel.price}
          amenities={amenities}
          placeholderColor={hotel.color}
          style={abs(440, 338 + i * 160)}
        />
      ))}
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
};
