import {
  useEffect,
  useState,
} from 'react';

import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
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
  CategoryTabs,
} from '@/components/search/CategoryTabs';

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
  '#2B3A55',
  '#5B2A22',
  '#2C4C6B',
  '#4472A8',
];


const CATEGORY_TABS = [
  '전체',
  '관광명소',
  '문화시설',
  '행사/공연/축제',
  '레포츠',
];


const CARD_W = 200;

const CARD_H = 250;

const PAGE_SIZE = 8;

const DEBOUNCE_MS = 400;


export default function AttractionsScreen() {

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
    categoryIndex,
    setCategoryIndex,
  ] =
    useState(0);


  const [
    all,
    setAll,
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
    useState(
      true,
    );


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


  // ---------------------------------------------------------------------------
  // Category
  //
  // 전체 -> undefined
  // 관광명소 -> "관광명소"
  // 문화시설 -> "문화시설"
  // ...
  //
  // 백엔드 placeCategory로 바로 전달
  // ---------------------------------------------------------------------------

  const selectedCategory =
    CATEGORY_TABS[
      categoryIndex
    ];


  const placeCategory =
    selectedCategory ===
    '전체'
      ? undefined
      : selectedCategory;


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


      /*
       * useAddToPlanner에서
       * 성공 / 실패 메시지를 모두 만들어서 반환하므로
       * 여기서는 그대로 보여주기만 하면 된다.
       *
       * 성공 예:
       * "제주도 여름 여행에 추가했어요"
       *
       * 활성 플래너 없음:
       * "먼저 여행을 선택해주세요"
       *
       * 실패:
       * "플래너 추가에 실패했어요"
       */
      showToast(
        result.message,
      );
    };


  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  useEffect(() => {

    const timer =
      setTimeout(
        () => {

          (
            async () => {

              try {

                setLoading(
                  true,
                );


                const data =
                  await searchPlaces(
                    {
                      type:
                        'PLACE',

                      keyword:
                        keyword ||
                        undefined,

                      region,

                      placeCategory,

                      imageOnly,

                      sort,
                    },
                  );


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
                  '관광지 목록 조회 실패:',
                  error,
                );


                setAll(
                  [],
                );

              } finally {

                setLoading(
                  false,
                );
              }
            }
          )();
        },

        DEBOUNCE_MS,
      );


    return () =>
      clearTimeout(
        timer,
      );

  }, [
    keyword,
    region,
    placeCategory,
    imageOnly,
    sort,
  ]);


  // ---------------------------------------------------------------------------
  // Infinite scroll
  // ---------------------------------------------------------------------------

  const visible =
    all.slice(
      0,
      visibleCount,
    );


  const hasMore =
    visibleCount <
    all.length;


  const sentinelRef =
    useInfiniteScroll(
      hasMore,

      () =>
        setVisibleCount(
          (count) =>
            count +
            PAGE_SIZE,
        ),
    );


  // ---------------------------------------------------------------------------
  // Filter
  // ---------------------------------------------------------------------------

  const handleFilterPress =
    () => {

      router.push({
        pathname:
          '/search/attractions-filter',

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
  // Render
  // ---------------------------------------------------------------------------

  return (
    <AppShell
      activeRoute="/search/attractions"
      flexContent
    >

      <ScrollView
        style={
          styles.fill
        }
        contentContainerStyle={
          styles.page
        }
      >

        {/* --------------------------------------------------------------- */}
        {/* Header */}
        {/* --------------------------------------------------------------- */}

        <Text
          style={
            styles.title
          }
        >
          관광지 탐색
        </Text>


        <Text
          style={
            styles.subtitle
          }
        >
          당신의 여백을 채울 장소를 찾아보세요
        </Text>


        {/* --------------------------------------------------------------- */}
        {/* Search */}
        {/* --------------------------------------------------------------- */}

        <SearchBar
          placeholder="장소 / 관광지를 검색해주세요"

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
        {/* Category */}
        {/* --------------------------------------------------------------- */}

        <CategoryTabs
          items={
            CATEGORY_TABS
          }

          activeIndex={
            categoryIndex
          }

          onSelect={(
            index,
          ) => {

            setCategoryIndex(
              index,
            );


            setVisibleCount(
              PAGE_SIZE,
            );
          }}
        />


        {/* --------------------------------------------------------------- */}
        {/* List */}
        {/* --------------------------------------------------------------- */}

        {loading ? (

          <Text
            style={
              styles.subtitle
            }
          >
            불러오는 중...
          </Text>

        ) : visible.length ===
          0 ? (

          <Text
            style={
              styles.subtitle
            }
          >
            표시할 장소가 없어요
          </Text>

        ) : (

          <View
            style={
              styles.grid
            }
          >

            {visible.map(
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
        {/* Infinite scroll sentinel */}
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


  loadingMore: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      '#8A8A8A',
  },
};