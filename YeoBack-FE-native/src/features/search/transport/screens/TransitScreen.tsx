
import {
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { AppShell } from '@/common/components/layout/AppShell';
import { BookingSiteCard } from '@/features/search/transport/components/BookingSiteCard';
import { SearchSwitcher } from '@/features/search/common/components/SearchSwitcher';

type BookingSite = {
  brand: string;
  color: string;
  url: string;
  fontSize?: number;
};

const TRAIN_SITES: BookingSite[] = [
  {
    brand: '레츠코레일',
    color: '#003876',
    fontSize: 16,
    url: 'https://www.letskorail.com',
  },
  {
    brand: 'SRT',
    color: '#7A2E8C',
    url: 'https://etk.srail.kr',
  },
];

const BUS_SITES: BookingSite[] = [
  {
    brand: '버스타고',
    color: '#1A73C7',
    url: 'https://www.bustago.or.kr',
  },
  {
    brand: 'KOBUS',
    color: '#E4002B',
    url: 'https://www.kobus.co.kr',
  },
  {
    brand: '티머니GO',
    color: '#2E8B57',
    url: 'https://www.tmoney.co.kr',
  },
  {
    brand: '카카오 T',
    color: '#3A1D1D',
    fontSize: 18,
    url: 'https://www.kakaocorp.com/page/service/service/KakaoTmap',
  },
];

const TRAVEL_SITES: BookingSite[] = [
  {
    brand: 'Trip.com',
    color: '#1A73C7',
    url: 'https://www.trip.com',
  },
  {
    brand: 'klook',
    color: '#1A1A1A',
    url: 'https://www.klook.com',
  },
];

function BookingSection({
  title,
  description,
  sites,
  cardWidth,
}: {
  title: string;
  description: string;
  sites: BookingSite[];
  cardWidth: number;
}) {
  return (
    <View className="w-full rounded-2xl border border-border-light bg-[#F8FAFD] px-5 py-6 tablet:px-7 tablet:py-7">
      <View className="mb-5 gap-[6px]">
        <Text className="font-pretendard-semibold text-[20px] text-text">
          {title}
        </Text>

        <Text className="font-pretendard-regular text-[13px] leading-5 text-[#8A8A8A]">
          {description}
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-4">
        {sites.map((site) => (
          <BookingSiteCard
            key={site.brand}
            brand={site.brand}
            color={site.color}
            url={site.url}
            fontSize={site.fontSize ?? 21}
            width={cardWidth}
            height={100}
          />
        ))}
      </View>
    </View>
  );
}

export default function TransitScreen() {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;

  const pagePadding = isMobile ? 20 : 32;
  const sectionPadding = isMobile ? 20 : 28;

  const contentWidth = Math.min(
    1100,
    Math.max(0, width - pagePadding * 2),
  );

  const innerWidth = Math.max(
    0,
    contentWidth - sectionPadding * 2,
  );

  const cardWidth = isMobile
    ? innerWidth
    : 210;

  return (
    <AppShell
      activeRoute="/search/transport/transit"
      flexContent
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-[70px] pt-8 tablet:px-8"
        showsVerticalScrollIndicator
      >
        <View className="gap-3">
          <Text className="font-nanum text-[32px] text-text">
            버스·기차 탐색
          </Text>

          <Text className="font-pretendard-regular text-[18px] text-text">
            당신의 여백을 시작할 방법을 찾아보세요
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-5 grow-0"
          contentContainerStyle={{
            alignItems: 'center',
          }}
        >
          <SearchSwitcher />
        </ScrollView>

        <View className="mx-auto mt-10 w-full max-w-[1100px]">
          <View className="mb-8 gap-[10px]">
            <Text className="font-pretendard-semibold text-[24px] text-text">
              예약 사이트 모아보기
            </Text>

            <Text className="font-pretendard-regular text-[15px] leading-6 text-[#8A8A8A]">
              기차부터 버스, 여행 플랫폼까지.
              {'\n'}
              원하는 예약 사이트에서 시간과 금액을 비교해 보세요.
            </Text>
          </View>

          <View className="gap-5">
            <BookingSection
              title="기차"
              description="KTX·일반열차와 SRT를 확인해 보세요."
              sites={TRAIN_SITES}
              cardWidth={cardWidth}
            />

            <BookingSection
              title="버스"
              description="고속·시외버스 예약 서비스를 확인해 보세요."
              sites={BUS_SITES}
              cardWidth={cardWidth}
            />

            <BookingSection
              title="여행 플랫폼"
              description="교통과 여행 상품을 함께 비교해 보세요."
              sites={TRAVEL_SITES}
              cardWidth={cardWidth}
            />
          </View>
        </View>
      </ScrollView>
    </AppShell>
  );
}
