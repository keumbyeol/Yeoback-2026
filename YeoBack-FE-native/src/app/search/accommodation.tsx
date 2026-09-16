import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';

import {
  searchPlaces,
  type SearchResult,
  type SearchSort,
} from '@/api/search';

import {
  useWishlist,
} from '@/api/wishlist';

import {
  AppShell,
} from '@/components/common/AppShell';

import {
  LazyMount,
} from '@/components/common/LazyMount';

import {
  Toast,
  useToast,
} from '@/components/common/Toast';

import {
  HotelCard,
} from '@/components/search/HotelCard';

import {
  SearchBar,
} from '@/components/search/SearchBar';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  useInfiniteScroll,
} from '@/hooks/useInfiniteScroll';

import {
  useAddToPlanner,
} from '@/lib/planner/useAddToPlanner';


const PALETTE = [
  '#4A5A6E',
  '#7A5A52',
  '#5A6E4A',
  '#6E4A5A',
];


const CARD_W =
  685;

const CARD_H =
  150;

const PAGE_SIZE =
  6;

const DEBOUNCE_MS =
  400;


export default function AccommodationScreen() {

  const router =
    useRouter();


  // ===========================================================================
  // Filter params
  // ===========================================================================

  const params =
    useLocalSearchParams<{
      region?: string;
      imageOnly?: string;
      sort?: string;
    }>();


  const region =
    typeof params.region ===
      'string' &&
    params.region.trim() !== ''
      ? params.region
      : undefined;


  const imageOnly =
    params.imageOnly ===
    'true';


  const sort:
    SearchSort =
      params.sort ===
        'name' ||
      params.sort ===
        'popular'
        ? params.sort
        : 'default';


  // ===========================================================================
  // Wishlist
  // ===========================================================================

  const {
    isLiked,
    toggle,
  } =
    useWishlist();


  // ===========================================================================
  // Planner
  // ===========================================================================

  const addToPlanner =
    useAddToPlanner();


  // ===========================================================================
  // Toast
  // ===========================================================================

  const {
    toast,
    showToast,
  } =
    useToast();


  // ===========================================================================
  // State
  // ===========================================================================

  const [
    keyword,
    setKeyword,
  ] =
    useState(
      '',
    );


  const [
    all,
    setAll,
  ] =
    useState<
      SearchResult[]
    >(
      [],
    );


  const [
    visibleCount,
    setVisibleCount,
  ] =
    useState(
      PAGE_SIZE,
    );


  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );


  // ===========================================================================
  // Planner 추가
  // ===========================================================================

  const handleAddToPlanner =
    async (
      item:
        SearchResult,
    ) => {

      const result =
        await addToPlanner(
          item,
        );


      showToast(
        result.message,
      );
    };


  // ===========================================================================
  // Filter
  // ===========================================================================

  const handleFilterPress =
    () => {

      router.push({
        pathname:
          '/search/accommodation-filter',

        params: {
          region:
            region ??
            '',

          imageOnly:
            String(
              imageOnly,
            ),

          sort,
        },
      });
    };


  // ===========================================================================
  // Naver Map
  // ===========================================================================

  const handleOpenNaverMap =
    async (
      hotel:
        SearchResult,
    ) => {

      /*
       * 괄호 안 영문 이름 제거
       *
       * 예:
       * 강남스테이힐(Gangnam Stay Hill)
       * ->
       * 강남스테이힐
       */
      const cleanHotelName =
        hotel.name
          .replace(
            /\([^)]*\)/g,
            '',
          )
          .trim();


      /*
       * 네이버 지도 검색 정확도를 위해
       * 숙소 이름 + 주소를 함께 검색
       *
       * 예:
       * 롯데호텔 서울 서울특별시 중구 을지로 30
       */
      const searchQuery =
        [
          cleanHotelName,
          hotel.address,
        ]
          .filter(
            Boolean,
          )
          .join(
            ' ',
          )
          .trim();


      const encodedQuery =
        encodeURIComponent(
          searchQuery,
        );


      const webUrl =
        `https://map.naver.com/p/search/${encodedQuery}`;


      const deepLink =
        `nmap://search?query=${encodedQuery}`;


      try {

        // ---------------------------------------------------------------------
        // Web
        // ---------------------------------------------------------------------

        if (
          Platform.OS ===
          'web'
        ) {

          await Linking.openURL(
            webUrl,
          );


          return;
        }


        // ---------------------------------------------------------------------
        // Mobile
        // ---------------------------------------------------------------------

        const supported =
          await Linking.canOpenURL(
            deepLink,
          );


        if (
          supported
        ) {

          await Linking.openURL(
            deepLink,
          );


          return;
        }


        await Linking.openURL(
          webUrl,
        );

      } catch (
        error
      ) {

        console.error(
          '네이버 지도 열기 실패:',
          error,
        );


        try {

          await Linking.openURL(
            webUrl,
          );

        } catch (
          fallbackError
        ) {

          console.error(
            '네이버 지도 웹 열기 실패:',
            fallbackError,
          );


          showToast(
            '네이버 지도를 열 수 없어요.',
          );
        }
      }
    };


  // ===========================================================================
  // Search
  // ===========================================================================

  useEffect(() => {

    let cancelled =
      false;


    const timer =
      setTimeout(
        () => {

          const load =
            async () => {

              try {

                setLoading(
                  true,
                );


                const data =
                  await searchPlaces({
                    type:
                      'ACCOMMODATION',

                    keyword:
                      keyword.trim() ||
                      undefined,

                    region,

                    imageOnly,

                    sort,
                  });


                if (
                  cancelled
                ) {
                  return;
                }


                setAll(
                  data,
                );


                setVisibleCount(
                  PAGE_SIZE,
                );

              } catch (
                error
              ) {

                console.error(
                  '숙소 목록 조회 실패:',
                  error,
                );


                if (
                  !cancelled
                ) {

                  setAll(
                    [],
                  );
                }

              } finally {

                if (
                  !cancelled
                ) {

                  setLoading(
                    false,
                  );
                }
              }
            };


          void load();

        },

        DEBOUNCE_MS,
      );


    return () => {

      cancelled =
        true;


      clearTimeout(
        timer,
      );
    };

  }, [
    keyword,
    region,
    imageOnly,
    sort,
  ]);


  // ===========================================================================
  // Infinite scroll
  // ===========================================================================

  const visible =
    useMemo(
      () =>
        all.slice(
          0,
          visibleCount,
        ),
      [
        all,
        visibleCount,
      ],
    );


  const hasMore =
    visibleCount <
    all.length;


  const sentinelRef =
    useInfiniteScroll(
      hasMore,

      () =>
        setVisibleCount(
          (
            count,
          ) =>
            count +
            PAGE_SIZE,
        ),
    );


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <AppShell
      activeRoute="/search/accommodation"
      flexContent
    >

      <ScrollView
        style={
          styles.fill
        }

        contentContainerStyle={
          styles.page
        }

        keyboardShouldPersistTaps="handled"
      >

        {/* ============================================================= */}
        {/* Header */}
        {/* ============================================================= */}

        <Text
          style={
            styles.title
          }
        >
          숙소 탐색
        </Text>


        <Text
          style={
            styles.subtitle
          }
        >
          당신의 여백을 채울 장소를 찾아보세요
        </Text>


        {/* ============================================================= */}
        {/* Search */}
        {/* ============================================================= */}

        <SearchBar
          placeholder="숙소 이름이나 위치를 검색해주세요"

          width={
            841
          }

          value={
            keyword
          }

          onChangeText={
            setKeyword
          }

          onFilterPress={
            handleFilterPress
          }
        />


        {/* ============================================================= */}
        {/* Active filters */}
        {/* ============================================================= */}

        {(region ||
          imageOnly ||
          sort !==
            'default') && (

          <View
            style={
              styles.activeFilterRow
            }
          >

            {region && (

              <View
                style={
                  styles.activeFilterChip
                }
              >
                <Text
                  style={
                    styles.activeFilterText
                  }
                >
                  {region}
                </Text>
              </View>
            )}


            {imageOnly && (

              <View
                style={
                  styles.activeFilterChip
                }
              >
                <Text
                  style={
                    styles.activeFilterText
                  }
                >
                  사진 있음
                </Text>
              </View>
            )}


            {sort ===
              'name' && (

              <View
                style={
                  styles.activeFilterChip
                }
              >
                <Text
                  style={
                    styles.activeFilterText
                  }
                >
                  이름순
                </Text>
              </View>
            )}


            {sort ===
              'popular' && (

              <View
                style={
                  styles.activeFilterChip
                }
              >
                <Text
                  style={
                    styles.activeFilterText
                  }
                >
                  인기순
                </Text>
              </View>
            )}

          </View>
        )}


        {/* ============================================================= */}
        {/* Result Count */}
        {/* ============================================================= */}

        <Text>

          <Text
            style={
              styles.resultLabel
            }
          >
            검색 결과{' '}
          </Text>


          <Text
            style={
              styles.resultCount
            }
          >
            {loading
              ? '...'
              : `${all.length}개`}
          </Text>

        </Text>


        {/* ============================================================= */}
        {/* Empty */}
        {/* ============================================================= */}

        {!loading &&
          visible.length ===
            0 && (

          <Text
            style={
              styles.emptyText
            }
          >
            표시할 숙소가 없어요
          </Text>
        )}


        {/* ============================================================= */}
        {/* List */}
        {/* ============================================================= */}

        <View
          style={
            styles.list
          }
        >

          {visible.map(
            (
              hotel,
              index,
            ) => (

              <LazyMount
                key={
                  `${hotel.type}-${hotel.id}`
                }

                width={
                  CARD_W
                }

                height={
                  CARD_H
                }
              >

                <HotelCard
                  width={
                    CARD_W
                  }

                  height={
                    CARD_H
                  }

                  title={
                    hotel.name
                  }

                  location={
                    hotel.address
                  }

                  placeholderColor={
                    PALETTE[
                      index %
                        PALETTE.length
                    ]
                  }

                  imageUrl={
                    hotel.imageUrl ??
                    undefined
                  }

                  liked={
                    isLiked(
                      hotel.type,
                      hotel.id,
                    )
                  }

                  onToggleLike={() =>
                    toggle(
                      hotel.type,
                      hotel.id,
                    )
                  }

                  onNaverMapPress={() =>
                    handleOpenNaverMap(
                      hotel,
                    )
                  }

                  onPress={() =>
                    handleAddToPlanner(
                      hotel,
                    )
                  }
                />

              </LazyMount>
            ),
          )}

        </View>


        {/* ============================================================= */}
        {/* Infinite scroll */}
        {/* ============================================================= */}

        {hasMore && (

          <View
            ref={
              sentinelRef
            }
          >

            <Text
              style={
                styles.loadingMore
              }
            >
              더 불러오는 중...
            </Text>

          </View>
        )}

      </ScrollView>


      {/* ================================================================= */}
      {/* Toast */}
      {/* ================================================================= */}

      {toast ? (

        <Toast
          key={
            toast.key
          }

          message={
            toast.message
          }
        />

      ) : null}

    </AppShell>
  );
}


const styles = {

  fill: {
    flex:
      1,
  },


  page: {
    padding:
      32,

    gap:
      16,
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
    fontFamily:
      FontFamily.regular,

    fontSize:
      18,

    color:
      Colors.textBody,
  },


  // =========================================================================
  // Filters
  // =========================================================================

  activeFilterRow: {
    flexDirection:
      'row' as const,

    flexWrap:
      'wrap' as const,

    gap:
      8,
  },


  activeFilterChip: {
    minHeight:
      28,

    paddingHorizontal:
      11,

    borderRadius:
      14,

    backgroundColor:
      '#EAF2FF',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  activeFilterText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      12,

    color:
      Colors.primary,
  },


  // =========================================================================
  // Results
  // =========================================================================

  resultLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      18,

    color:
      Colors.textBody,
  },


  resultCount: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      18,

    color:
      Colors.primary,
  },


  emptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      16,

    color:
      Colors.primaryMuted,

    paddingVertical:
      12,
  },


  list: {
    gap:
      10,
  },


  loadingMore: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      '#8A8A8A',
  },
};