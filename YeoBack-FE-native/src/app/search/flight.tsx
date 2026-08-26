import { Text, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { BookingSiteCard } from '@/components/search/BookingSiteCard';
import { Colors, FontFamily } from '@/constants/theme';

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

// 검색 필터(출발지/도착지/날짜/인원 등)는 요금 API가 없는 상태에서는 의미가 없어서 걷어내고,
// 예약 사이트 모아보기만 화면 가운데에 두는 걸로 단순화함
export default function TransitScreen() {
  return (
    <AppShell activeRoute="/search/flight" flexContent>
      <View style={styles.page}>
        <Text style={styles.title}>버스·기차 탐색</Text>
        <Text style={styles.subtitle}>당신의 여백을 시작할 방법을 찾아보세요</Text>

        <View style={styles.center}>
          <Text style={styles.sectionHeading}>예약 사이트 모아보기</Text>
          <Text style={styles.sectionSubtitle}>사이트를 통해 금액을 비교하고 예약하세요.</Text>

          <View style={styles.grid}>
            {bookingSites.map((site) => (
              <BookingSiteCard
                key={site.brand}
                brand={site.brand}
                color={site.color}
                url={site.url}
                fontSize={site.fontSize ?? 21}
                width={210}
                height={100}
              />
            ))}
          </View>
        </View>
      </View>
    </AppShell>
  );
}

const styles = {
  page: {
    flex: 1,
    padding: 32,
    gap: 20,
  },
  title: { fontFamily: FontFamily.logo, fontSize: 32, color: Colors.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 18, color: Colors.textBody },
  center: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
  },
  sectionHeading: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary },
  sectionSubtitle: { fontFamily: FontFamily.regular, fontSize: 14, color: '#8A8A8A' },
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'center' as const,
    gap: 22,
    marginTop: 20,
  },
};
