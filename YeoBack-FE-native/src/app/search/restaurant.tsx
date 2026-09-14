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
  Pressable,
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
  ChevronDownIcon,
} from '@/components/common/SharedIcons';

import {
  PlaceCard,
} from '@/components/search/PlaceCard';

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
  '#4A3226',
  '#6B5A3A',
  '#7A5C4E',
  '#B7A88E',
  '#3E4A55',
  '#5A6B4A',
];


const REGIONS = [
  '전체',
  '서울',
  '부산',
  '인천',
  '강원',
];


const CARD_W = 200;

const CARD_H = 250;

const PAGE_SIZE = 8;

const DEBOUNCE_MS = 400;


export default function RestaurantScreen() {

  const router =
    useRouter();


  // ---------------------------------------------------------------------------
  // 필터 페이지에서 전달받은 값
  // ---------------------------------------------------------------------------

  const params =
    useLocalSearchParams<{
      region?: string;
      imageOnly?: string;
      sort?: string;
    }>();


  // ---------------------------------------------------------------------------
  // Wishlist
  // ---------------------------------------------------------------------------

  const {
    isLiked,
    toggle,
  } =
    useWishlist();


  // ---------------------------------------------------------------------------
  // Planner
  // ---------------------------------------------------------------------------

  const addToPlanner =
    useAddToPlanner();


  // ---------------------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------------------

  const {
    toast,
    showToast,
  } =
    useToast();


  // ---------------------------------------------------------------------------
  // Local state
  // ---------------------------------------------------------------------------

  const [
    keyword,
    setKeyword,
  ] =
    useState('');


  const [
    regionOpen,
    setRegionOpen,
  ] =
    useState(false);


  const [
    popular,
    setPopular,
  ] =
    useState<SearchResult[]>(
      [],
    );


  const [
    popularLoading,
    setPopularLoading,
  ] =
    useState(true);


  const [
    results,
    setResults,
  ] =
    useState<SearchResult[]>(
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
    useState(true);


  // ---------------------------------------------------------------------------
  // URL params -> filter values
  // ---------------------------------------------------------------------------

  const region =
    typeof params.region ===
      'string' &&
    params.region.trim() !== ''
      ? params.region
      : undefined;


  const imageOnly =
    params.imageOnly ===
    'true';


  const sort: SearchSort =
    params.sort === 'name' ||
    params.sort === 'popular'
      ? params.sort
      : 'default';


  const selectedRegionLabel =
    region ??
    '전체';


  // ---------------------------------------------------------------------------
  // Planner 추가
  // ---------------------------------------------------------------------------

  const handleAddToPlanner =
    async (
      item: SearchResult,
    ) => {

      const result =
        await addToPlanner(
          item,
        );


      showToast(
        result.message,
      );
    };


  // ---------------------------------------------------------------------------
  // 지역 드롭다운
  // ---------------------------------------------------------------------------

  const handleRegionSelect =
    (
      nextRegion: string,
    ) => {

      setRegionOpen(
        false,
      );


      router.replace({
        pathname:
          '/search/restaurant',

        params: {
          region:
            nextRegion ===
            '전체'
              ? ''
              : nextRegion,

          imageOnly:
            String(
              imageOnly,
            ),

          sort,
        },
      });
    };


  // ---------------------------------------------------------------------------
  // 필터
  //
  // Attractions와 동일하게 SearchBar 내부 필터 아이콘을 누르면
  // RestaurantFilterScreen으로 이동한다.
  // ---------------------------------------------------------------------------

  const handleFilterPress =
    () => {

      setRegionOpen(
        false,
      );


      router.push({
        pathname:
          '/search/restaurant-filter',

        params: {
          region:
            region ?? '',

          imageOnly:
            String(
              imageOnly,
            ),

          sort,
        },
      });
    };


  // ---------------------------------------------------------------------------
  // 인기 맛집
  // ---------------------------------------------------------------------------

  useEffect(() => {

    let cancelled =
      false;


    const loadPopular =
      async () => {

        try {

          setPopularLoading(
            true,
          );


          const data =
            await searchPlaces({
              type:
                'RESTAURANT',

              region,

              imageOnly,

              sort:
                'popular',
            });


          if (
            cancelled
          ) {
            return;
          }


          setPopular(
            data.slice(
              0,
              2,
            ),
          );

        } catch (
          error
        ) {

          console.error(
            '인기 맛집 조회 실패:',
            error,
          );


          if (
            !cancelled
          ) {

            setPopular(
              [],
            );
          }

        } finally {

          if (
            !cancelled
          ) {

            setPopularLoading(
              false,
            );
          }
        }
      };


    void loadPopular();


    return () => {

      cancelled =
        true;
    };

  }, [
    region,
    imageOnly,
  ]);


  // ---------------------------------------------------------------------------
  // 식당 검색
  // ---------------------------------------------------------------------------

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
                      'RESTAURANT',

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


                setResults(
                  data,
                );


                setVisibleCount(
                  PAGE_SIZE,
                );

              } catch (
                error
              ) {

                console.error(
                  '식당 목록 조회 실패:',
                  error,
                );


                if (
                  !cancelled
                ) {

                  setResults(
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


  // ---------------------------------------------------------------------------
  // Infinite scroll
  // ---------------------------------------------------------------------------

  const visibleRest =
    useMemo(
      () =>
        results.slice(
          0,
          visibleCount,
        ),
      [
        results,
        visibleCount,
      ],
    );


  const hasMore =
    visibleCount <
    results.length;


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


  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <AppShell
      activeRoute="/search/restaurant"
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

        {/* --------------------------------------------------------------- */}
        {/* Header */}
        {/* --------------------------------------------------------------- */}

        <Text
          style={
            styles.title
          }
        >
          식당 탐색
        </Text>


        <Text
          style={
            styles.subtitle
          }
        >
          당신의 여백을 채울 장소를 찾아보세요
        </Text>


        {/* --------------------------------------------------------------- */}
        {/* 지역 선택 + 인기 맛집 */}
        {/* --------------------------------------------------------------- */}

        <View
          style={
            styles.popularHeaderRow
          }
        >

          <View
            style={
              styles.regionDropdownWrap
            }
          >

            <Pressable
              onPress={
                () =>
                  setRegionOpen(
                    (
                      current,
                    ) =>
                      !current,
                  )
              }

              style={({
                pressed,
              }) => [
                styles.regionTrigger,

                pressed &&
                  styles.regionTriggerPressed,

                regionOpen &&
                  styles.regionTriggerOpen,
              ]}
            >

              <Text
                style={
                  styles.regionTriggerText
                }
              >
                {selectedRegionLabel ===
                '전체'
                  ? '전체 지역'
                  : selectedRegionLabel}
              </Text>


              <View
                style={[
                  styles.chevronWrap,

                  regionOpen &&
                    styles.chevronWrapOpen,
                ]}
              >
                <ChevronDownIcon
                  size={
                    14
                  }

                  color={
                    Colors.primary
                  }
                />
              </View>

            </Pressable>


            {/* ----------------------------------------------------------- */}
            {/* 지역 드롭다운 메뉴 */}
            {/* ----------------------------------------------------------- */}

            {regionOpen && (

              <View
                style={
                  styles.regionMenu
                }
              >

                {REGIONS.map(
                  (
                    item,
                  ) => {

                    const active =
                      item ===
                      selectedRegionLabel;


                    return (

                      <Pressable
                        key={
                          item
                        }

                        onPress={
                          () =>
                            handleRegionSelect(
                              item,
                            )
                        }

                        style={({
                          pressed,
                        }) => [
                          styles.regionOption,

                          active &&
                            styles.regionOptionActive,

                          pressed &&
                            styles.regionOptionPressed,
                        ]}
                      >

                        <Text
                          style={[
                            styles.regionOptionText,

                            active &&
                              styles.regionOptionTextActive,
                          ]}
                        >
                          {item ===
                          '전체'
                            ? '전체 지역'
                            : item}
                        </Text>


                        {active && (

                          <Text
                            style={
                              styles.regionCheck
                            }
                          >
                            ✓
                          </Text>
                        )}

                      </Pressable>
                    );
                  },
                )}

              </View>
            )}

          </View>


          <Text
            style={
              styles.sectionLabel
            }
          >
            인기 맛집
          </Text>

        </View>


        {/* --------------------------------------------------------------- */}
        {/* 인기 맛집 */}
        {/* --------------------------------------------------------------- */}

        {popularLoading ? (

          <Text
            style={
              styles.subtitle
            }
          >
            불러오는 중...
          </Text>

        ) : popular.length ===
          0 ? (

          <Text
            style={
              styles.emptyText
            }
          >
            표시할 인기 맛집이 없어요
          </Text>

        ) : (

          <View
            style={
              styles.popularRow
            }
          >

            {popular.map(
              (
                item,
                index,
              ) => (

                <LazyMount
                  key={
                    `${item.type}-${item.id}`
                  }

                  width={
                    322
                  }

                  height={
                    230
                  }
                >

                  <PlaceCard
                    width={
                      322
                    }

                    height={
                      230
                    }

                    imageHeight={
                      130
                    }

                    rank={
                      index +
                      1
                    }

                    placeholderColor={
                      PALETTE[
                        index %
                          PALETTE.length
                      ]
                    }

                    imageUrl={
                      item.imageUrl ??
                      undefined
                    }

                    title={
                      item.name
                    }

                    location={
                      item.address
                    }

                    liked={
                      isLiked(
                        item.type,
                        item.id,
                      )
                    }

                    onToggleLike={
                      () =>
                        toggle(
                          item.type,
                          item.id,
                        )
                    }

                    onAddPress={
                      () =>
                        handleAddToPlanner(
                          item,
                        )
                    }
                  />

                </LazyMount>
              ),
            )}

          </View>
        )}


        {/* --------------------------------------------------------------- */}
        {/* Search */}
        {/*
            중요:
            별도 필터 버튼을 만들지 않는다.

            AttractionsScreen과 동일하게
            SearchBar 내부에 원래 존재하는 필터 아이콘에
            onFilterPress를 연결한다.
        */}
        {/* --------------------------------------------------------------- */}

        <SearchBar
          placeholder="식당 이름이나 위치를 검색해주세요"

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


        {/* --------------------------------------------------------------- */}
        {/* 적용 중인 필터 */}
        {/* --------------------------------------------------------------- */}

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


        {/* --------------------------------------------------------------- */}
        {/* 식당 목록 */}
        {/* --------------------------------------------------------------- */}

        {loading ? (

          <Text
            style={
              styles.subtitle
            }
          >
            불러오는 중...
          </Text>

        ) : visibleRest.length ===
          0 ? (

          <Text
            style={
              styles.subtitle
            }
          >
            표시할 식당이 없어요
          </Text>

        ) : (

          <View
            style={
              styles.grid
            }
          >

            {visibleRest.map(
              (
                item,
                index,
              ) => (

                <LazyMount
                  key={
                    `${item.type}-${item.id}`
                  }

                  width={
                    CARD_W
                  }

                  height={
                    CARD_H
                  }
                >

                  <PlaceCard
                    width={
                      CARD_W
                    }

                    height={
                      CARD_H
                    }

                    imageHeight={
                      168
                    }

                    placeholderColor={
                      PALETTE[
                        (
                          index +
                          2
                        ) %
                          PALETTE.length
                      ]
                    }

                    imageUrl={
                      item.imageUrl ??
                      undefined
                    }

                    title={
                      item.name
                    }

                    location={
                      item.address
                    }

                    liked={
                      isLiked(
                        item.type,
                        item.id,
                      )
                    }

                    onToggleLike={
                      () =>
                        toggle(
                          item.type,
                          item.id,
                        )
                    }

                    onAddPress={
                      () =>
                        handleAddToPlanner(
                          item,
                        )
                    }
                  />

                </LazyMount>
              ),
            )}

          </View>
        )}


        {/* --------------------------------------------------------------- */}
        {/* Infinite scroll */}
        {/* --------------------------------------------------------------- */}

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


      {/* ----------------------------------------------------------------- */}
      {/* Toast */}
      {/* ----------------------------------------------------------------- */}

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
    flex: 1,
  },


  page: {
    padding: 32,

    gap: 20,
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


  // -------------------------------------------------------------------------
  // Region
  // -------------------------------------------------------------------------

  popularHeaderRow: {
    position:
      'relative' as const,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      24,

    zIndex:
      100,
  },


  regionDropdownWrap: {
    position:
      'relative' as const,

    zIndex:
      200,
  },


  regionTrigger: {
    minWidth:
      150,

    height:
      42,

    paddingHorizontal:
      14,

    borderWidth:
      1,

    borderColor:
      '#D8E1EF',

    borderRadius:
      12,

    backgroundColor:
      Colors.white,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,

    gap:
      10,
  },


  regionTriggerPressed: {
    backgroundColor:
      '#F7F9FC',
  },


  regionTriggerOpen: {
    borderColor:
      Colors.primary,

    backgroundColor:
      '#F9FBFF',
  },


  regionTriggerText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      15,

    color:
      Colors.primary,
  },


  chevronWrap: {
    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  chevronWrapOpen: {
    transform: [
      {
        rotate:
          '180deg',
      },
    ],
  },


  regionMenu: {
    position:
      'absolute' as const,

    top:
      48,

    left:
      0,

    width:
      150,

    backgroundColor:
      Colors.white,

    borderWidth:
      1,

    borderColor:
      '#D8E1EF',

    borderRadius:
      12,

    paddingVertical:
      6,

    boxShadow:
      '0px 6px 18px rgba(0, 31, 97, 0.12)',

    zIndex:
      500,

    elevation:
      500,
  },


  regionOption: {
    minHeight:
      38,

    paddingHorizontal:
      14,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,
  },


  regionOptionActive: {
    backgroundColor:
      '#EAF2FF',
  },


  regionOptionPressed: {
    backgroundColor:
      '#F2F6FC',
  },


  regionOptionText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      Colors.primaryMuted,
  },


  regionOptionTextActive: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },


  regionCheck: {
    fontFamily:
      FontFamily.bold,

    fontSize:
      13,

    color:
      Colors.primary,
  },


  sectionLabel: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      20,

    color:
      Colors.primary,
  },


  // -------------------------------------------------------------------------
  // Active filters
  // -------------------------------------------------------------------------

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


  // -------------------------------------------------------------------------
  // Cards
  // -------------------------------------------------------------------------

  popularRow: {
    flexDirection:
      'row' as const,

    flexWrap:
      'wrap' as const,

    gap:
      20,
  },


  grid: {
    flexDirection:
      'row' as const,

    flexWrap:
      'wrap' as const,

    gap:
      20,

    rowGap:
      40,
  },


  emptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      Colors.primaryMuted,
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