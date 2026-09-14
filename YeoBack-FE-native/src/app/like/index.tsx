import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  LikePlaceCard,
} from '@/components/like/LikePlaceCard';

import {
  AppShell,
} from '@/components/common/AppShell';

import {
  SlidersIcon,
} from '@/components/common/SharedIcons';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  addDetail,
  getPlanner,
} from '@/api/planner';

import {
  useActivePlannerId,
} from '@/hooks/useActivePlanner';

import {
  getMyWishlist,
  removeWish,
  type WishItem,
} from '@/api/wishlist';


type LikeSort =
  | 'default'
  | 'name'
  | 'popular';


const CARD_COLORS = [
  '#1C2B49',
  '#C97B3D',
  '#7C8B74',
  '#6FA8DC',
  '#8C2A25',
  '#5B7A5B',
];


export default function LikeScreen() {

  const router =
    useRouter();


  const params =
    useLocalSearchParams<{
      category?: string;
      region?: string;
      sort?: string;
    }>();


  const [
    plannerId,
  ] =
    useActivePlannerId();


  // ===========================================================================
  // Filter params
  // ===========================================================================

  const category =
    params.category ===
      'PLACE' ||
    params.category ===
      'RESTAURANT' ||
    params.category ===
      'ACCOMMODATION'
      ? params.category
      : undefined;


  const region =
    typeof params.region ===
      'string' &&
    params.region.trim() !==
      ''
      ? params.region
      : undefined;


  const sort:
    LikeSort =
      params.sort ===
        'name' ||
      params.sort ===
        'popular'
        ? params.sort
        : 'default';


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
    wishes,
    setWishes,
  ] =
    useState<
      WishItem[]
    >(
      [],
    );


  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );


  // ===========================================================================
  // Load wishlist
  // ===========================================================================

  useEffect(() => {

    let cancelled =
      false;


    (
      async () => {

        try {

          setLoading(
            true,
          );


          const data =
            await getMyWishlist();


          if (
            cancelled
          ) {

            return;
          }


          setWishes(
            Array.isArray(
              data,
            )
              ? data
              : [],
          );

        } catch (
          error
        ) {

          console.error(
            '찜 목록 조회 실패:',
            error,
          );


          if (
            !cancelled
          ) {

            setWishes(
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
      }
    )();


    return () => {

      cancelled =
        true;
    };

  }, []);


  // ===========================================================================
  // Filter / search / sort
  // ===========================================================================

  const visible =
    useMemo(
      () => {

        const q =
          keyword
            .trim()
            .toLowerCase();


        const filtered =
          wishes.filter(
            (
              wish,
            ) => {

              // ---------------------------------------------------------------
              // Category
              // ---------------------------------------------------------------

              const matchesCategory =
                !category ||
                wish.placeType ===
                  category;


              // ---------------------------------------------------------------
              // Region
              // ---------------------------------------------------------------

              const matchesRegion =
                !region ||
                wish.placeAddress?.startsWith(
                  region,
                );


              // ---------------------------------------------------------------
              // Keyword
              // ---------------------------------------------------------------

              const name =
                wish.placeName
                  ?.toLowerCase() ??
                '';


              const address =
                wish.placeAddress
                  ?.toLowerCase() ??
                '';


              const matchesKeyword =
                q ===
                  '' ||
                name.includes(
                  q,
                ) ||
                address.includes(
                  q,
                );


              return (
                matchesCategory &&
                matchesRegion &&
                matchesKeyword
              );
            },
          );


        // ---------------------------------------------------------------
        // 이름순
        // ---------------------------------------------------------------

        if (
          sort ===
          'name'
        ) {

          return [
            ...filtered,
          ].sort(
            (
              a,
              b,
            ) =>
              (
                a.placeName ??
                ''
              ).localeCompare(
                b.placeName ??
                  '',
                'ko',
              ),
          );
        }


        // ---------------------------------------------------------------
        // 인기순
        // 전체 사용자 찜 수 기준
        // ---------------------------------------------------------------

        if (
          sort ===
          'popular'
        ) {

          return [
            ...filtered,
          ].sort(
            (
              a,
              b,
            ) => {

              if (
                b.likeCount !==
                a.likeCount
              ) {

                return (
                  b.likeCount -
                  a.likeCount
                );
              }


              return (
                b.wishId -
                a.wishId
              );
            },
          );
        }


        // ---------------------------------------------------------------
        // 기본순
        // 최근 찜한 항목 우선
        // ---------------------------------------------------------------

        return [
          ...filtered,
        ].sort(
          (
            a,
            b,
          ) =>
            b.wishId -
            a.wishId,
        );

      },
      [
        wishes,
        keyword,
        category,
        region,
        sort,
      ],
    );


  // ===========================================================================
  // Filter modal
  // ===========================================================================

  const handleFilterPress =
    () => {

      router.push({
        pathname:
          '/like/filter',

        params: {
          category:
            category ??
            '',

          region:
            region ??
            '',

          sort,
        },
      });
    };


  // ===========================================================================
  // Unlike
  // ===========================================================================

  const unlike =
    async (
      wishId:
        number,
    ) => {

      const previous =
        wishes;


      setWishes(
        (
          current,
        ) =>
          current.filter(
            (
              wish,
            ) =>
              wish.wishId !==
              wishId,
          ),
      );


      try {

        await removeWish(
          wishId,
        );

      } catch (
        error
      ) {

        console.error(
          '찜 삭제 실패:',
          error,
        );


        setWishes(
          previous,
        );
      }
    };


  // ===========================================================================
  // Planner 추가
  // ===========================================================================

  const addToPlanner =
    async (
      wish:
        WishItem,
    ) => {

      if (
        !plannerId
      ) {

        router.push(
          '/trip-list',
        );


        return;
      }


      try {

        const planner =
          await getPlanner(
            plannerId,
          );


        const firstDayDetails =
          (
            planner.details ??
            []
          ).filter(
            (
              detail,
            ) =>
              detail.dayNumber ===
              1,
          );


        const maxTravelOrder =
          firstDayDetails.reduce(
            (
              max,
              detail,
            ) =>
              Math.max(
                max,
                detail.travelOrder ??
                  0,
              ),
            0,
          );


        await addDetail(
          plannerId,
          {
            placeType:
              wish.placeType,

            placeId:
              wish.placeId,

            dayNumber:
              1,

            travelOrder:
              maxTravelOrder +
              1,
          },
        );

      } catch (
        error
      ) {

        console.error(
          '찜 장소 플래너 추가 실패:',
          error,
        );
      }
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <AppShell
      activeRoute="/like"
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

        <View
          style={
            styles.headerRow
          }
        >

          <View>

            <Text
              style={
                styles.logo
              }
            >
              찜
            </Text>


            <Text
              style={
                styles.subtitle
              }
            >
              마음에 드는 장소를 저장해 보세요
            </Text>

          </View>


          {/* =========================================================== */}
          {/* Search */}
          {/* =========================================================== */}

          <View
            style={
              styles.searchRow
            }
          >

            <View
              style={
                styles.searchBox
              }
            >

              <TextInput
                value={
                  keyword
                }

                onChangeText={
                  setKeyword
                }

                placeholder="찜한 장소를 검색해 보세요"

                placeholderTextColor={
                  Colors.primaryMuted
                }

                style={
                  styles.searchInput
                }
              />


              <Pressable
                style={
                  styles.filterButton
                }

                onPress={
                  handleFilterPress
                }

                hitSlop={
                  8
                }
              >

                <SlidersIcon
                  size={
                    30
                  }

                  color={
                    Colors.primary
                  }
                />

              </Pressable>

            </View>

          </View>

        </View>


        {/* ============================================================= */}
        {/* Active filters */}
        {/* ============================================================= */}

        {(category ||
          region ||
          sort !==
            'default') && (

          <View
            style={
              styles.activeFilterRow
            }
          >

            {category ===
              'PLACE' && (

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
                  관광지
                </Text>

              </View>
            )}


            {category ===
              'RESTAURANT' && (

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
                  식당
                </Text>

              </View>
            )}


            {category ===
              'ACCOMMODATION' && (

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
                  숙소
                </Text>

              </View>
            )}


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
        {/* Content */}
        {/* ============================================================= */}

        {loading ? (

          <Text
            style={
              styles.emptyText
            }
          >
            불러오는 중...
          </Text>

        ) : visible.length ===
          0 ? (

          <Text
            style={
              styles.emptyText
            }
          >
            {wishes.length ===
            0
              ? '아직 찜한 장소가 없어요'
              : '표시할 장소가 없어요'}
          </Text>

        ) : (

          <View
            style={
              styles.grid
            }
          >

            {visible.map(
              (
                wish,
                index,
              ) => (

                <LikePlaceCard
                  key={
                    wish.wishId
                  }

                  category={
                    wish.placeType ===
                    'PLACE'
                      ? '관광지'
                      : wish.placeType ===
                          'RESTAURANT'
                        ? '식당'
                        : '숙소'
                  }

                  title={
                    wish.placeName
                  }

                  location={
                    wish.placeAddress
                  }

                  imageUrl={
                    wish.imageUrl
                  }

                  placeholderColor={
                    CARD_COLORS[
                      index %
                        CARD_COLORS.length
                    ]
                  }

                  liked={
                    true
                  }

                  onToggleLike={() =>
                    unlike(
                      wish.wishId,
                    )
                  }

                  onAddToPlanner={() =>
                    addToPlanner(
                      wish,
                    )
                  }
                />
              ),
            )}

          </View>
        )}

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
    padding:
      32,

    gap:
      24,

    paddingBottom:
      60,
  },


  headerRow: {
    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'flex-start' as const,

    gap:
      20,
  },


  logo: {
    fontFamily:
      FontFamily.logo,

    fontSize:
      34,

    color:
      Colors.primary,
  },


  subtitle: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      20,

    color:
      Colors.primary,

    marginTop:
      6,
  },


  // =========================================================================
  // Search
  // =========================================================================

  searchRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      14,
  },


  searchBox: {
    width:
      440,

    height:
      59,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    borderRadius:
      16,

    borderWidth:
      1,

    borderColor:
      Colors.border,

    backgroundColor:
      Colors.white,

    paddingLeft:
      22,

    paddingRight:
      14,
  },


  searchInput: {
    flex:
      1,

    fontFamily:
      FontFamily.regular,

    fontSize:
      16,

    color:
      Colors.primary,

    outlineStyle:
      'none' as any,
  },


  filterButton: {
    width:
      34,

    height:
      34,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  // =========================================================================
  // Active filters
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

  emptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      17,

    color:
      Colors.primaryMuted,
  },


  grid: {
    flexDirection:
      'row' as const,

    flexWrap:
      'wrap' as const,

    gap:
      46,

    rowGap:
      20,
  },
};