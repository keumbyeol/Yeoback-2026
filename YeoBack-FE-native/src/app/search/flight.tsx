import {
  ScrollView,
  Text,
  View,
} from 'react-native';

import {
  AppShell,
} from '@/components/common/AppShell';

import {
  BookingSiteCard,
} from '@/components/search/BookingSiteCard';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';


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
}: {
  title: string;
  description: string;
  sites: BookingSite[];
}) {
  return (
    <View
      style={
        styles.section
      }
    >
      <View
        style={
          styles.sectionHeader
        }
      >
        <Text
          style={
            styles.sectionHeading
          }
        >
          {title}
        </Text>


        <Text
          style={
            styles.sectionDescription
          }
        >
          {description}
        </Text>
      </View>


      <View
        style={
          styles.grid
        }
      >
        {sites.map(
          (
            site,
          ) => (
            <BookingSiteCard
              key={
                site.brand
              }

              brand={
                site.brand
              }

              color={
                site.color
              }

              url={
                site.url
              }

              fontSize={
                site.fontSize ??
                21
              }

              width={
                210
              }

              height={
                100
              }
            />
          ),
        )}
      </View>
    </View>
  );
}


export default function TransitScreen() {
  return (
    <AppShell
      activeRoute="/search/flight"
      flexContent
    >
      <ScrollView
        style={
          styles.fill
        }

        contentContainerStyle={
          styles.page
        }

        showsVerticalScrollIndicator
      >
        {/* ============================================================= */}
        {/* Header */}
        {/* ============================================================= */}

        <Text
          style={
            styles.title
          }
        >
          버스·기차 탐색
        </Text>


        <Text
          style={
            styles.subtitle
          }
        >
          당신의 여백을 시작할 방법을 찾아보세요
        </Text>


        {/* ============================================================= */}
        {/* Content */}
        {/* ============================================================= */}

        <View
          style={
            styles.content
          }
        >
          {/* =========================================================== */}
          {/* Intro */}
          {/* =========================================================== */}

          <View
            style={
              styles.introBlock
            }
          >
            <Text
              style={
                styles.introTitle
              }
            >
              예약 사이트 모아보기
            </Text>


            <Text
              style={
                styles.introSubtitle
              }
            >
              원하는 교통수단의 예약 사이트로 이동해
              시간과 금액을 비교해 보세요.
            </Text>
          </View>


          {/* =========================================================== */}
          {/* Train */}
          {/* =========================================================== */}

          <BookingSection
            title="기차"
            description="KTX·일반열차와 SRT를 확인해 보세요."
            sites={
              TRAIN_SITES
            }
          />


          {/* =========================================================== */}
          {/* Bus */}
          {/* =========================================================== */}

          <BookingSection
            title="버스"
            description="고속·시외버스 예약 서비스를 확인해 보세요."
            sites={
              BUS_SITES
            }
          />


          {/* =========================================================== */}
          {/* Travel platform */}
          {/* =========================================================== */}

          <BookingSection
            title="여행 플랫폼"
            description="교통과 여행 상품을 함께 비교해 보세요."
            sites={
              TRAVEL_SITES
            }
          />
        </View>
      </ScrollView>
    </AppShell>
  );
}


const styles = {

  fill: {
    flex:
      1,
  },


  page: {
    paddingTop:
      32,

    paddingHorizontal:
      32,

    paddingBottom:
      60,
  },


  title: {
    fontFamily:
      FontFamily.logo,

    fontSize:
      32,

    color:
      Colors.primary,
  },


  subtitle: {
    marginTop:
      12,

    fontFamily:
      FontFamily.regular,

    fontSize:
      18,

    color:
      Colors.textBody,
  },


  // =========================================================================
  // Main content
  // =========================================================================

  content: {
    width:
      '100%' as const,

    maxWidth:
      1100,

    alignSelf:
      'center' as const,

    marginTop:
      40,

    gap:
      42,
  },


  // =========================================================================
  // Intro
  // =========================================================================

  introBlock: {
    alignItems:
      'center' as const,

    gap:
      6,

    marginBottom:
      4,
  },


  introTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      22,

    color:
      Colors.primary,

    textAlign:
      'center' as const,
  },


  introSubtitle: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    lineHeight:
      20,

    color:
      '#8A8A8A',

    textAlign:
      'center' as const,
  },


  // =========================================================================
  // Sections
  // =========================================================================

  section: {
    width:
      '100%' as const,

    gap:
      16,
  },


  sectionHeader: {
    gap:
      4,
  },


  sectionHeading: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      20,

    color:
      Colors.primary,
  },


  sectionDescription: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      '#8A8A8A',
  },


  grid: {
    flexDirection:
      'row' as const,

    flexWrap:
      'wrap' as const,

    gap:
      20,
  },
};