import {
  useEffect,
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
  searchPlaces,
  type PlaceType,
  type SearchResult,
} from '@/api/search';


type Props = {
  onClose: () => void;

  onPick: (
    item: SearchResult,
  ) => void | Promise<void>;
};


const CATEGORIES: {
  key: PlaceType;
  label: string;
}[] = [
  {
    key: 'PLACE',
    label: '관광지',
  },

  {
    key: 'RESTAURANT',
    label: '식당',
  },

  {
    key: 'ACCOMMODATION',
    label: '숙소',
  },
];


const DEBOUNCE_MS =
  400;


/**
 * 관광지 / 식당 / 숙소 검색 화면과
 * 같은 DB 검색 결과를 불러와
 * 타임라인에 바로 추가하는 모달
 */
export function PlaceSearchModal({
  onClose,
  onPick,
}: Props) {

  const [
    category,
    setCategory,
  ] =
    useState<PlaceType>(
      'PLACE',
    );


  const [
    keyword,
    setKeyword,
  ] =
    useState(
      '',
    );


  const [
    results,
    setResults,
  ] =
    useState<
      SearchResult[]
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


  /**
   * id만 저장하면
   * PLACE 164 / RESTAURANT 164처럼
   * 서로 다른 타입의 동일 id를 구분하지 못할 수 있으므로
   * type-id 조합으로 저장한다.
   */
  const [
    addingKey,
    setAddingKey,
  ] =
    useState<
      string | null
    >(
      null,
    );


  // ===========================================================================
  // 검색
  // ===========================================================================

  useEffect(() => {

    let cancelled =
      false;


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
                  await searchPlaces({
                    type:
                      category,

                    keyword:
                      keyword.trim() ||
                      undefined,
                  });


                if (
                  cancelled
                ) {
                  return;
                }


                setResults(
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
                  '장소 검색 실패:',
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
            }
          )();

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
    category,
    keyword,
  ]);


  // ===========================================================================
  // 일정 추가
  // ===========================================================================

  const handlePick =
    async (
      item:
        SearchResult,
    ) => {

      const itemKey =
        `${item.type}-${item.id}`;


      setAddingKey(
        itemKey,
      );


      try {

        await onPick(
          item,
        );

      } catch (
        error
      ) {

        console.error(
          '장소 추가 실패:',
          error,
        );

      } finally {

        setAddingKey(
          null,
        );
      }
    };


  // ===========================================================================
  // Render
  // ===========================================================================

  return (
    <>

      {/* ============================================================= */}
      {/* Backdrop */}
      {/* ============================================================= */}

      <Pressable
        style={
          styles.backdrop
        }

        onPress={
          onClose
        }
      />


      {/* ============================================================= */}
      {/* Panel */}
      {/* ============================================================= */}

      <View
        style={
          styles.panel
        }
      >

        <Text
          style={
            styles.title
          }
        >
          장소 검색해서 추가
        </Text>


        {/* =========================================================== */}
        {/* Category */}
        {/* =========================================================== */}

        <View
          style={
            styles.tabs
          }
        >

          {CATEGORIES.map(
            (
              item,
            ) => {

              const active =
                category ===
                item.key;


              return (
                <Pressable
                  key={
                    item.key
                  }

                  onPress={() =>
                    setCategory(
                      item.key,
                    )
                  }

                  style={[
                    styles.tab,

                    active &&
                      styles.tabActive,
                  ]}
                >

                  <Text
                    style={[
                      styles.tabText,

                      active &&
                        styles.tabTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>

                </Pressable>
              );
            },
          )}

        </View>


        {/* =========================================================== */}
        {/* Search */}
        {/* =========================================================== */}

        <TextInput
          value={
            keyword
          }

          onChangeText={
            setKeyword
          }

          placeholder="장소 이름으로 검색해 보세요"

          placeholderTextColor={
            Colors.primaryMuted
          }

          style={
            styles.searchInput
          }
        />


        {/* =========================================================== */}
        {/* Results */}
        {/* =========================================================== */}

        <ScrollView
          style={
            styles.list
          }

          keyboardShouldPersistTaps="handled"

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

          ) : results.length ===
            0 ? (

            <Text
              style={
                styles.emptyText
              }
            >
              검색 결과가 없어요
            </Text>

          ) : (

            results.map(
              (
                item,
              ) => {

                /**
                 * 핵심:
                 * id만 쓰지 않고 type + id를 사용한다.
                 *
                 * 예:
                 * PLACE-164
                 * RESTAURANT-164
                 * ACCOMMODATION-164
                 */
                const itemKey =
                  `${item.type}-${item.id}`;


                const isAdding =
                  addingKey ===
                  itemKey;


                return (
                  <View
                    key={
                      itemKey
                    }

                    style={
                      styles.row
                    }
                  >

                    {/* Image */}

                    {item.imageUrl ? (

                      <Image
                        source={{
                          uri:
                            item.imageUrl,
                        }}

                        style={
                          styles.rowImage
                        }

                        resizeMode="cover"
                      />

                    ) : (

                      <View
                        style={[
                          styles.rowImage,

                          {
                            backgroundColor:
                              Colors.placeholder,
                          },
                        ]}
                      />

                    )}


                    {/* Place info */}

                    <View
                      style={
                        styles.rowInfo
                      }
                    >

                      <Text
                        style={
                          styles.rowTitle
                        }

                        numberOfLines={
                          1
                        }
                      >
                        {item.name}
                      </Text>


                      <Text
                        style={
                          styles.rowAddress
                        }

                        numberOfLines={
                          1
                        }
                      >
                        {item.address}
                      </Text>

                    </View>


                    {/* Add */}

                    <Pressable
                      style={[
                        styles.addButton,

                        isAdding &&
                          styles.addButtonDisabled,
                      ]}

                      onPress={() =>
                        handlePick(
                          item,
                        )
                      }

                      disabled={
                        isAdding
                      }
                    >

                      <Text
                        style={
                          styles.addButtonText
                        }
                      >
                        {isAdding
                          ? '추가 중...'
                          : '추가'}
                      </Text>

                    </Pressable>

                  </View>
                );
              },
            )
          )}

        </ScrollView>


        {/* =========================================================== */}
        {/* Close */}
        {/* =========================================================== */}

        <Pressable
          style={
            styles.closeButton
          }

          onPress={
            onClose
          }
        >

          <Text
            style={
              styles.closeButtonText
            }
          >
            닫기
          </Text>

        </Pressable>

      </View>

    </>
  );
}


// =============================================================================
// Styles
// =============================================================================

const styles = {

  backdrop: {
    position:
      'absolute' as const,

    top:
      0,

    left:
      0,

    right:
      0,

    bottom:
      0,

    backgroundColor:
      'rgba(0, 31, 97, 0.3)',

    zIndex:
      900,
  },


  panel: {
    position:
      'absolute' as const,

    top:
      160,

    left:
      471,

    width:
      400,

    height:
      440,

    zIndex:
      901,

    backgroundColor:
      Colors.white,

    borderRadius:
      16,

    padding:
      20,

    boxShadow:
      '0px 12px 30px rgba(0, 31, 97, 0.25)',
  },


  title: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      17,

    color:
      Colors.primary,

    marginBottom:
      14,
  },


  // =========================================================================
  // Tabs
  // =========================================================================

  tabs: {
    flexDirection:
      'row' as const,

    gap:
      8,

    marginBottom:
      10,
  },


  tab: {
    borderRadius:
      14,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    paddingHorizontal:
      14,

    height:
      28,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  tabActive: {
    backgroundColor:
      '#EAF2FF',

    borderColor:
      Colors.primary,
  },


  tabText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primaryMuted,
  },


  tabTextActive: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },


  // =========================================================================
  // Search
  // =========================================================================

  searchInput: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      Colors.primary,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    borderRadius:
      8,

    height:
      36,

    paddingHorizontal:
      10,

    marginBottom:
      10,

    outlineStyle:
      'none' as any,
  },


  // =========================================================================
  // Results
  // =========================================================================

  list: {
    flex:
      1,
  },


  emptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primaryMuted,

    paddingVertical:
      20,

    textAlign:
      'center' as const,
  },


  row: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      10,

    paddingVertical:
      8,

    borderBottomWidth:
      1,

    borderBottomColor:
      '#EEF1F6',
  },


  rowImage: {
    width:
      44,

    height:
      44,

    borderRadius:
      8,

    flexShrink:
      0,
  },


  rowInfo: {
    flex:
      1,

    minWidth:
      0,
  },


  rowTitle: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.primary,
  },


  rowAddress: {
    fontFamily:
      FontFamily.light,

    fontSize:
      12,

    color:
      Colors.primaryMuted,

    marginTop:
      2,
  },


  // =========================================================================
  // Add
  // =========================================================================

  addButton: {
    borderRadius:
      8,

    borderWidth:
      1,

    borderColor:
      Colors.primary,

    paddingHorizontal:
      12,

    height:
      28,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    flexShrink:
      0,
  },


  addButtonDisabled: {
    opacity:
      0.5,
  },


  addButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      12,

    color:
      Colors.primary,
  },


  // =========================================================================
  // Close
  // =========================================================================

  closeButton: {
    marginTop:
      10,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    height:
      36,

    borderRadius:
      8,

    backgroundColor:
      '#F0F2F6',
  },


  closeButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.primary,
  },
};