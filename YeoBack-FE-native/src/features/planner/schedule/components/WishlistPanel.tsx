import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  getMyWishlist,
  removeWish,
  type WishItem,
} from '@/api/wishlist';

import {
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';


type Props = {
  onClose: () => void;

  onAddToPlanner?: (
    wish: WishItem,
  ) => void | Promise<void>;
};


export function WishlistPanel({
  onClose,
  onAddToPlanner,
}: Props) {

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
    keyword,
    setKeyword,
  ] =
    useState(
      '',
    );


  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );


  const [
    addingWishId,
    setAddingWishId,
  ] =
    useState<
      number | null
    >(
      null,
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
            '찜 패널 목록 조회 실패:',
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
  // Search
  // ===========================================================================

  const visibleWishes =
    useMemo(
      () => {

        const q =
          keyword
            .trim()
            .toLowerCase();


        if (
          q ===
          ''
        ) {

          return wishes;
        }


        return wishes.filter(
          (
            wish,
          ) => {

            const name =
              wish.placeName
                ?.toLowerCase() ??
              '';


            const address =
              wish.placeAddress
                ?.toLowerCase() ??
              '';


            return (
              name.includes(
                q,
              ) ||
              address.includes(
                q,
              )
            );
          },
        );

      },
      [
        wishes,
        keyword,
      ],
    );


  // ===========================================================================
  // Unlike
  // ===========================================================================

  const handleUnlike =
    async (
      wish:
        WishItem,
    ) => {

      const previous =
        wishes;


      setWishes(
        (
          current,
        ) =>
          current.filter(
            (
              item,
            ) =>
              item.wishId !==
              wish.wishId,
          ),
      );


      try {

        await removeWish(
          wish.wishId,
        );

      } catch (
        error
      ) {

        console.error(
          '찜 패널 삭제 실패:',
          error,
        );


        setWishes(
          previous,
        );
      }
    };


  // ===========================================================================
  // Add planner
  // ===========================================================================

  const handleAdd =
    async (
      wish:
        WishItem,
    ) => {

      if (
        !onAddToPlanner
      ) {
        return;
      }


      try {

        setAddingWishId(
          wish.wishId,
        );


        await onAddToPlanner(
          wish,
        );

      } catch (
        error
      ) {

        console.error(
          '찜 패널 플래너 추가 실패:',
          error,
        );

      } finally {

        setAddingWishId(
          null,
        );
      }
    };


  // ===========================================================================
  // Category label
  // ===========================================================================

  const getCategoryLabel =
    (
      wish:
        WishItem,
    ) => {

      switch (
        wish.placeType
      ) {

        case 'PLACE':
          return '관광지';

        case 'RESTAURANT':
          return '식당';

        case 'ACCOMMODATION':
          return '숙소';

        default:
          return '장소';
      }
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <View
      style={
        styles.panel
      }
    >

      {/* ============================================================= */}
      {/* Header */}
      {/* ============================================================= */}

      <View
        style={
          styles.header
        }
      >

        <View
          style={
            styles.titleRow
          }
        >

          <View
            style={
              styles.titleIconBox
            }
          >
            <HeartIcon
              size={
                18
              }

              color={
                Colors.primary
              }
            />
          </View>


          <Text
            style={
              styles.title
            }
          >
            찜 목록
          </Text>

        </View>


        <Pressable
          onPress={
            onClose
          }

          hitSlop={
            8
          }

          style={({
            pressed,
          }) => [
            styles.closeButton,

            pressed &&
              styles.closeButtonPressed,
          ]}
        >

          <Text
            style={
              styles.closeButtonText
            }
          >
            ×
          </Text>

        </Pressable>

      </View>


      {/* ============================================================= */}
      {/* Search */}
      {/* ============================================================= */}

      <View
        style={
          styles.searchRow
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


        <View
          style={
            styles.searchButton
          }
        >
          <Text
            style={
              styles.searchButtonText
            }
          >
            검색
          </Text>
        </View>

      </View>


      <Text
        style={
          styles.helperText
        }
      >
        찜한 장소를 확인하고 플래너에 바로 추가해 보세요.
      </Text>


      {/* ============================================================= */}
      {/* List */}
      {/* ============================================================= */}

      <ScrollView
        style={
          styles.list
        }

        contentContainerStyle={
          styles.listContent
        }

        showsVerticalScrollIndicator
      >

        {loading ? (

          <Text
            style={
              styles.emptyText
            }
          >
            불러오는 중...
          </Text>

        ) : visibleWishes.length ===
          0 ? (

          <Text
            style={
              styles.emptyText
            }
          >
            {wishes.length ===
            0
              ? '아직 찜한 장소가 없어요.'
              : '검색 결과가 없어요.'}
          </Text>

        ) : (

          visibleWishes.map(
            (
              wish,
            ) => {

              const isAdding =
                addingWishId ===
                wish.wishId;


              return (
                <View
                  key={
                    wish.wishId
                  }

                  style={
                    styles.item
                  }
                >

                  <View
                    style={
                      styles.itemTopRow
                    }
                  >

                    <View
                      style={
                        styles.itemInfo
                      }
                    >

                      <View
                        style={
                          styles.itemTitleRow
                        }
                      >

                        <Text
                          style={
                            styles.itemTitle
                          }

                          numberOfLines={
                            1
                          }
                        >
                          {wish.placeName}
                        </Text>


                        <Text
                          style={
                            styles.categoryText
                          }
                        >
                          {getCategoryLabel(
                            wish,
                          )}
                        </Text>

                      </View>


                      <View
                        style={
                          styles.addressRow
                        }
                      >

                        <PinIcon
                          size={
                            11
                          }

                          color={
                            Colors.primaryMuted
                          }
                        />


                        <Text
                          style={
                            styles.itemAddress
                          }

                          numberOfLines={
                            1
                          }
                        >
                          {wish.placeAddress}
                        </Text>

                      </View>

                    </View>


                    {wish.imageUrl ? (

                      <Image
                        source={{
                          uri:
                            wish.imageUrl,
                        }}

                        style={
                          styles.itemImage
                        }

                        resizeMode="cover"
                      />

                    ) : (

                      <View
                        style={[
                          styles.itemImage,

                          styles.itemImagePlaceholder,
                        ]}
                      />

                    )}

                  </View>


                  <View
                    style={
                      styles.itemActionRow
                    }
                  >

                    <Pressable
                      onPress={() =>
                        handleUnlike(
                          wish,
                        )
                      }

                      style={({
                        pressed,
                      }) => [
                        styles.unlikeButton,

                        pressed &&
                          styles.actionPressed,
                      ]}
                    >
                      <HeartIcon
                        size={
                          14
                        }

                        color={
                          Colors.primary
                        }

                        filled
                      />


                      <Text
                        style={
                          styles.unlikeButtonText
                        }
                      >
                        찜 해제
                      </Text>

                    </Pressable>


                    <Pressable
                      onPress={() =>
                        handleAdd(
                          wish,
                        )
                      }

                      disabled={
                        isAdding
                      }

                      style={({
                        pressed,
                      }) => [
                        styles.addButton,

                        pressed &&
                          styles.actionPressed,

                        isAdding &&
                          styles.addButtonDisabled,
                      ]}
                    >

                      <Text
                        style={
                          styles.addButtonText
                        }
                      >
                        {isAdding
                          ? '추가 중...'
                          : '+ 플래너에 추가'}
                      </Text>

                    </Pressable>

                  </View>

                </View>
              );
            },
          )
        )}

      </ScrollView>

    </View>
  );
}


// =============================================================================
// Styles
// =============================================================================

const styles = {

  panel: {
    width:
      320,

    flexShrink:
      0,

    alignSelf:
      'stretch' as const,

    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth:
      1,

    borderColor:
      '#D8DDE8',

    borderRadius:
      10,

    padding:
      14,

    gap:
      12,

    boxShadow:
      '0px 3px 12px rgba(0, 31, 97, 0.10)',
  },


  // =========================================================================
  // Header
  // =========================================================================

  header: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,
  },


  titleRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      7,
  },


  titleIconBox: {
    width:
      24,

    height:
      24,

   

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  title: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      15,

    color:
      Colors.primary,
  },


  closeButton: {
    width:
      26,

    height:
      26,

    borderRadius:
      13,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  closeButtonPressed: {
    backgroundColor:
      '#F1F4F8',
  },


  closeButtonText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      20,

    lineHeight:
      21,

    color:
      Colors.primaryMuted,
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
      6,
  },


  searchInput: {
    flex:
      1,

    height:
      34,

    borderWidth:
      1,

    borderColor:
      '#B9CAE7',

    borderRadius:
      7,

    paddingHorizontal:
      9,

    fontFamily:
      FontFamily.regular,

    fontSize:
      11,

    color:
      Colors.primary,

    outlineStyle:
      'none' as any,
  },


  searchButton: {
    width:
      48,

    height:
      34,

    borderRadius:
      7,

    backgroundColor:
      '#8FB0DE',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  searchButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      11,

    color:
      Colors.white,
  },


  helperText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      10,

    color:
      Colors.primaryMuted,
  },


  // =========================================================================
  // List
  // =========================================================================

  list: {
    flex:
      1,
  },


  listContent: {
    paddingBottom:
      4,
  },


  emptyText: {
    paddingVertical:
      24,

    fontFamily:
      FontFamily.regular,

    fontSize:
      12,

    textAlign:
      'center' as const,

    color:
      Colors.primaryMuted,
  },


  item: {
    paddingVertical:
      10,

    borderBottomWidth:
      1,

    borderBottomColor:
      '#D9E2F0',

    gap:
      7,
  },


  itemTopRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      10,
  },


  itemInfo: {
    flex:
      1,

    minWidth:
      0,

    gap:
      5,
  },


  itemTitleRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      5,
  },


  itemTitle: {
    flex:
      1,

    fontFamily:
      FontFamily.medium,

    fontSize:
      13,

    color:
      Colors.primary,
  },


  categoryText: {
    flexShrink:
      0,

    fontFamily:
      FontFamily.regular,

    fontSize:
      9,

    color:
      Colors.primaryMuted,
  },


  addressRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      3,
  },


  itemAddress: {
    flex:
      1,

    fontFamily:
      FontFamily.regular,

    fontSize:
      10,

    color:
      Colors.primaryMuted,
  },


  itemImage: {
    width:
      58,

    height:
      42,

    borderRadius:
      4,

    flexShrink:
      0,
  },


  itemImagePlaceholder: {
    backgroundColor:
      Colors.placeholder,
  },


  itemActionRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,

    gap:
      8,
  },


  unlikeButton: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      4,

    minHeight:
      26,
  },


  unlikeButtonText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      10,

    color:
      Colors.primaryMuted,
  },


  addButton: {
    minHeight:
      26,

    paddingHorizontal:
      8,

    borderRadius:
      6,

    borderWidth:
      1,

    borderColor:
      '#B9CAE7',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  addButtonDisabled: {
    opacity:
      0.5,
  },


  addButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      10,

    color:
      Colors.primary,
  },


  actionPressed: {
    opacity:
      0.6,
  },
};