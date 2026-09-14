import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import {
  deletePlanner,
  getMyPlanners,
  getPlanner,
  updatePlanner,
  uploadPlannerImage,
  uploadPlannerImageFile,
  type Planner,
  type PlannerMember,
} from '@/api/planner';

import {
  AppShell,
} from '@/components/common/AppShell';

import {
  TripCard,
} from '@/components/trip/TripCard';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  getActivePlannerIdImmediate,
  setActivePlannerIdImmediate,
} from '@/hooks/useActivePlanner';

type SortType =
  | 'latest'
  | 'oldest';

/* =========================================================
 * Utils
 * ======================================================= */

const formatDate = (
  iso: string,
) => {
  if (!iso) {
    return '';
  }

  return iso.replaceAll(
    '-',
    '.',
  );
};

const toCard = (
  planner: Planner,
) => ({
  title:
    planner.title,

  dateRange:
    `${formatDate(
      planner.startDate,
    )} - ${formatDate(
      planner.endDate,
    ).slice(5)}`,

  description:
    planner.shared
      ? '함께하는 여행'
      : '',

  imageUrl:
    planner.coverImageUrl,
});

/* =========================================================
 * Screen
 * ======================================================= */

export default function TripListScreen() {
  const router =
    useRouter();

  /* -------------------------------------------------------
   * Planner list
   * ----------------------------------------------------- */

  const [
    planners,
    setPlanners,
  ] =
    useState<Planner[]>([]);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  /**
   * 중요:
   * API 조회 실패와 실제 여행 0개를 구분하기 위한 상태
   */
  const [
    listLoadError,
    setListLoadError,
  ] =
    useState('');

  /* -------------------------------------------------------
   * Search
   * ----------------------------------------------------- */

  const [
    searchInput,
    setSearchInput,
  ] =
    useState('');

  const [
    keyword,
    setKeyword,
  ] =
    useState('');

  /* -------------------------------------------------------
   * Sort
   * ----------------------------------------------------- */

  const [
    sortType,
    setSortType,
  ] =
    useState<SortType>(
      'latest',
    );

  const [
    sortMenuOpen,
    setSortMenuOpen,
  ] =
    useState(false);

  /* -------------------------------------------------------
   * Card menu
   * ----------------------------------------------------- */

  const [
    menuOpenId,
    setMenuOpenId,
  ] =
    useState<number | null>(
      null,
    );

  const [
    deletingId,
    setDeletingId,
  ] =
    useState<number | null>(
      null,
    );

  /* -------------------------------------------------------
   * Edit modal
   * ----------------------------------------------------- */

  const [
    editingPlanner,
    setEditingPlanner,
  ] =
    useState<Planner | null>(
      null,
    );

  const [
    editTitle,
    setEditTitle,
  ] =
    useState('');

  const [
    editCoverImageUrl,
    setEditCoverImageUrl,
  ] =
    useState<string | null>(
      null,
    );

  const [
    members,
    setMembers,
  ] =
    useState<PlannerMember[]>(
      [],
    );

  const [
    editLoading,
    setEditLoading,
  ] =
    useState(false);

  const [
    saving,
    setSaving,
  ] =
    useState(false);

  const [
    imageUploading,
    setImageUploading,
  ] =
    useState(false);

  /* =========================================================
   * Load planners
   * ======================================================= */

  useEffect(() => {
    let cancelled = false;

    const loadPlanners =
      async () => {
        try {
          setLoading(
            true,
          );

          setListLoadError(
            '',
          );

          const data =
            await getMyPlanners();

          console.log(
            '🔥 getMyPlanners 응답:',
            data,
          );

          if (
            cancelled
          ) {
            return;
          }

          /**
           * 정상 응답인 경우에만
           * planners를 실제 응답값으로 교체
           */
          if (
            Array.isArray(
              data,
            )
          ) {
            setPlanners(
              data,
            );

            console.log(
              '🔥 여행 개수:',
              data.length,
            );

            return;
          }

          /**
           * 응답 형식이 이상한 경우
           * 무조건 빈 배열로 바꾸지 않는다.
           */
          console.error(
            '🔥 여행 목록 응답이 배열이 아님:',
            data,
          );

          setListLoadError(
            '여행 목록 응답 형식이 올바르지 않습니다.',
          );
        } catch (
          error
        ) {
          console.error(
            '🔥 여행 기록 조회 실패:',
            error,
          );

          if (
            !cancelled
          ) {
            /**
             * 중요:
             * API 조회가 실패했다고 해서
             * "여행이 0개다"라고 처리하지 않음.
             */
            setListLoadError(
              '여행 기록을 불러오지 못했어요.',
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

    void loadPlanners();

    return () => {
      cancelled =
        true;
    };
  }, []);

  /* =========================================================
   * Open planner
   * ======================================================= */

  const openPlanner =
    async (
      plannerId: number,
    ) => {
      if (
        menuOpenId !==
        null
      ) {
        return;
      }

      await setActivePlannerIdImmediate(
        plannerId,
      );

      router.push(
        '/planner/timeline',
      );
    };

  /* =========================================================
   * Search
   * ======================================================= */

  const handleSearch =
    () => {
      setKeyword(
        searchInput.trim(),
      );

      setMenuOpenId(
        null,
      );

      setSortMenuOpen(
        false,
      );
    };

  /* =========================================================
   * Delete
   * ======================================================= */

  const executeRemovePlanner =
    async (
      plannerId: number,
    ) => {
      setMenuOpenId(
        null,
      );

      setDeletingId(
        plannerId,
      );

      try {
        console.log(
          '여행 삭제 시작:',
          plannerId,
        );

        /**
         * 삭제하기 전에 현재 active planner를 확인.
         */
        const currentActiveId =
          await getActivePlannerIdImmediate();

        /**
         * 서버에서 실제 여행 삭제.
         */
        await deletePlanner(
          plannerId,
        );

        /**
         * 삭제 후 남아 있는 플래너 목록.
         */
        const nextPlanners =
          planners.filter(
            (
              planner,
            ) =>
              planner.plannerId !==
              plannerId,
          );

        /**
         * 화면 목록에서도 즉시 제거.
         */
        setPlanners(
          nextPlanners,
        );

        /**
         * 삭제한 여행이 현재 활성 여행이었다면
         * active planner를 반드시 다시 정리해야 함.
         */
        if (
          currentActiveId ===
          plannerId
        ) {
          if (
            nextPlanners.length >
            0
          ) {
            /**
             * 남아 있는 여행이 있으면
             * 첫 번째 여행을 활성 여행으로 지정.
             */
            const nextPlannerId =
              nextPlanners[0]
                .plannerId;

            await setActivePlannerIdImmediate(
              nextPlannerId,
            );

            console.log(
              '활성 여행 자동 변경:',
              nextPlannerId,
            );
          } else {
            /**
             * 마지막 여행까지 삭제했다면
             * active planner 자체를 제거.
             */
            await setActivePlannerIdImmediate(
              null,
            );

            console.log(
              '남은 여행 없음 - active planner 제거',
            );
          }
        }

        console.log(
          '여행 삭제 성공:',
          plannerId,
        );
      } catch (
        error
      ) {
        console.error(
          '여행 삭제 실패:',
          error,
        );

        if (
          Platform.OS ===
          'web'
        ) {
          window.alert(
            '여행을 삭제하지 못했습니다.',
          );
        } else {
          Alert.alert(
            '삭제 실패',
            '여행을 삭제하지 못했습니다.',
          );
        }
      } finally {
        setDeletingId(
          null,
        );
      }
    };

  const removePlanner =
    async (
      plannerId: number,
    ) => {
      await executeRemovePlanner(
        plannerId,
      );
    };

  /* =========================================================
   * Edit open / close
   * ======================================================= */

  const openEditModal =
    async (
      planner: Planner,
    ) => {
      console.log(
        '여행 수정 열기:',
        planner.plannerId,
      );

      setMenuOpenId(
        null,
      );

      setEditingPlanner(
        planner,
      );

      setEditTitle(
        planner.title,
      );

      setEditCoverImageUrl(
        planner.coverImageUrl,
      );

      setMembers(
        [],
      );

      setEditLoading(
        true,
      );

      try {
        const detail =
          await getPlanner(
            planner.plannerId,
          );

        setMembers(
          Array.isArray(
            detail.members,
          )
            ? detail.members
            : [],
        );

        setEditTitle(
          detail.title,
        );

        setEditCoverImageUrl(
          detail.coverImageUrl,
        );
      } catch (
        error
      ) {
        console.error(
          '여행 상세 조회 실패:',
          error,
        );
      } finally {
        setEditLoading(
          false,
        );
      }
    };

  const closeEditModal =
    () => {
      if (
        saving ||
        imageUploading
      ) {
        return;
      }

      setEditingPlanner(
        null,
      );

      setEditTitle(
        '',
      );

      setEditCoverImageUrl(
        null,
      );

      setMembers(
        [],
      );
    };

  /* =========================================================
   * Image
   * ======================================================= */

  const changeCoverImage =
    async () => {
      if (
        imageUploading
      ) {
        return;
      }

      try {
        const result =
          await ImagePicker.launchImageLibraryAsync(
            {
              mediaTypes: [
                'images',
              ],

              allowsEditing:
                true,

              quality:
                0.85,
            },
          );

        if (
          result.canceled ||
          !result.assets?.length
        ) {
          return;
        }

        const asset =
          result.assets[0];

        setImageUploading(
          true,
        );

        let uploaded:
          | {
              imageUrl: string;
            }
          | undefined;

        if (
          Platform.OS ===
            'web' &&
          asset.file
        ) {
          uploaded =
            await uploadPlannerImageFile(
              asset.file,
            );
        } else {
          uploaded =
            await uploadPlannerImage(
              {
                uri:
                  asset.uri,

                name:
                  asset.fileName ??
                  `trip-cover-${Date.now()}.jpg`,

                type:
                  asset.mimeType ??
                  'image/jpeg',
              },
            );
        }

        setEditCoverImageUrl(
          uploaded.imageUrl,
        );
      } catch (
        error
      ) {
        console.error(
          '대표 사진 업로드 실패:',
          error,
        );

        if (
          Platform.OS ===
          'web'
        ) {
          window.alert(
            '대표 사진 업로드에 실패했습니다.',
          );
        } else {
          Alert.alert(
            '업로드 실패',
            '대표 사진을 업로드하지 못했습니다.',
          );
        }
      } finally {
        setImageUploading(
          false,
        );
      }
    };

  const removeCoverImage =
    () => {
      setEditCoverImageUrl(
        null,
      );
    };

  /* =========================================================
   * Save edit
   * ======================================================= */

  const savePlannerEdit =
    async () => {
      if (
        !editingPlanner
      ) {
        return;
      }

      const nextTitle =
        editTitle.trim();

      if (
        !nextTitle
      ) {
        if (
          Platform.OS ===
          'web'
        ) {
          window.alert(
            '여행 제목을 입력해주세요.',
          );
        } else {
          Alert.alert(
            '제목 확인',
            '여행 제목을 입력해주세요.',
          );
        }

        return;
      }

      try {
        setSaving(
          true,
        );

        const updated =
          await updatePlanner(
            editingPlanner.plannerId,
            {
              title:
                nextTitle,

              startDate:
                editingPlanner.startDate,

              endDate:
                editingPlanner.endDate,

              shared:
                editingPlanner.shared,

              totalBudget:
                editingPlanner.totalBudget,

              coverImageUrl:
                editCoverImageUrl ??
                '',
            },
          );

        setPlanners(
          (
            prev,
          ) =>
            prev.map(
              (
                planner,
              ) =>
                planner.plannerId ===
                editingPlanner.plannerId
                  ? {
                      ...planner,

                      ...updated,

                      title:
                        nextTitle,

                      coverImageUrl:
                        editCoverImageUrl,
                    }
                  : planner,
            ),
        );

        setEditingPlanner(
          null,
        );

        setMembers(
          [],
        );
      } catch (
        error
      ) {
        console.error(
          '여행 수정 실패:',
          error,
        );

        if (
          Platform.OS ===
          'web'
        ) {
          window.alert(
            '여행 정보를 저장하지 못했습니다.',
          );
        } else {
          Alert.alert(
            '저장 실패',
            '여행 정보를 저장하지 못했습니다.',
          );
        }
      } finally {
        setSaving(
          false,
        );
      }
    };

  /* =========================================================
   * Filter / sort / group
   * ======================================================= */

  const byYear =
    useMemo(() => {
      const query =
        keyword
          .trim()
          .toLowerCase();

      const filtered =
        planners.filter(
          (
            planner,
          ) =>
            planner.title
              .toLowerCase()
              .includes(
                query,
              ),
        );

      const sorted =
        [
          ...filtered,
        ].sort(
          (
            a,
            b,
          ) => {
            const aTime =
              new Date(
                a.startDate,
              ).getTime();

            const bTime =
              new Date(
                b.startDate,
              ).getTime();

            if (
              sortType ===
              'oldest'
            ) {
              return (
                aTime -
                bTime
              );
            }

            return (
              bTime -
              aTime
            );
          },
        );

      const groups =
        new Map<
          string,
          Planner[]
        >();

      for (
        const planner of
        sorted
      ) {
        const year =
          planner.startDate.slice(
            0,
            4,
          );

        if (
          !groups.has(
            year,
          )
        ) {
          groups.set(
            year,
            [],
          );
        }

        groups
          .get(
            year,
          )!
          .push(
            planner,
          );
      }

      const entries =
        [
          ...groups.entries(),
        ];

      entries.sort(
        (
          a,
          b,
        ) => {
          if (
            sortType ===
            'oldest'
          ) {
            return a[0].localeCompare(
              b[0],
            );
          }

          return b[0].localeCompare(
            a[0],
          );
        },
      );

      return entries;
    }, [
      planners,
      keyword,
      sortType,
    ]);

  const hasAny =
    byYear.length >
    0;

  /* =========================================================
   * Render
   * ======================================================= */

  return (
    <AppShell
      activeRoute="/trip-list"
      flexContent
    >
      <ScrollView
        style={
          styles.scroll
        }
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator
      >
        <View
          style={
            styles.page
          }
        >
          {/* =================================================
              Header
          ================================================== */}

          <View
            style={
              styles.headerRow
            }
          >
            <View>
              <Text
                style={
                  styles.pageTitle
                }
              >
                여행 기록
              </Text>

              <Text
                style={
                  styles.pageSubtitle
                }
              >
                지금까지의 여행을
                모아보세요
              </Text>
            </View>

            <View
              style={
                styles.headerActions
              }
            >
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
                      searchInput
                    }
                    onChangeText={
                      setSearchInput
                    }
                    onSubmitEditing={
                      handleSearch
                    }
                    placeholder="제목으로 여행을 검색해 보세요"
                    placeholderTextColor={
                      Colors.primaryMuted
                    }
                    style={
                      styles.searchInput
                    }
                    returnKeyType="search"
                  />
                </View>

                <Pressable
                  style={
                    styles.searchButton
                  }
                  onPress={
                    handleSearch
                  }
                >
                  <Text
                    style={
                      styles.searchButtonLabel
                    }
                  >
                    검색
                  </Text>
                </Pressable>
              </View>

              <View
                style={
                  styles.sortWrap
                }
              >
                <Pressable
                  style={
                    styles.sortButton
                  }
                  onPress={() => {
                    setMenuOpenId(
                      null,
                    );

                    setSortMenuOpen(
                      (
                        prev,
                      ) =>
                        !prev,
                    );
                  }}
                >
                  <Text
                    style={
                      styles.sortButtonLabel
                    }
                  >
                    {sortType ===
                    'latest'
                      ? '최신 여행순'
                      : '오래된 여행순'}
                  </Text>

                  <Text
                    style={
                      styles.sortArrow
                    }
                  >
                    ▾
                  </Text>
                </Pressable>

                {sortMenuOpen && (
                  <View
                    style={
                      styles.sortMenu
                    }
                  >
                    <Pressable
                      style={
                        styles.sortMenuItem
                      }
                      onPress={() => {
                        setSortType(
                          'latest',
                        );

                        setSortMenuOpen(
                          false,
                        );
                      }}
                    >
                      <Text
                        style={[
                          styles.sortMenuText,

                          sortType ===
                            'latest' &&
                            styles.sortMenuTextActive,
                        ]}
                      >
                        최신 여행순
                      </Text>
                    </Pressable>

                    <Pressable
                      style={
                        styles.sortMenuItem
                      }
                      onPress={() => {
                        setSortType(
                          'oldest',
                        );

                        setSortMenuOpen(
                          false,
                        );
                      }}
                    >
                      <Text
                        style={[
                          styles.sortMenuText,

                          sortType ===
                            'oldest' &&
                            styles.sortMenuTextActive,
                        ]}
                      >
                        오래된 여행순
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* =================================================
              Body
          ================================================== */}

          <View
            style={
              styles.body
            }
          >
            <View
              style={
                styles.statsBox
              }
            >
              <Text
                style={
                  styles.statsTitle
                }
              >
                현재까지의 기록
              </Text>

              <View
                style={
                  styles.statsDivider
                }
              />

              <View
                style={
                  styles.statsRow
                }
              >
                <Text
                  style={
                    styles.statsLabel
                  }
                >
                  Trips
                </Text>

                <Text
                  style={
                    styles.statsValue
                  }
                >
                  {
                    planners.length
                  }
                </Text>
              </View>
            </View>

            {/* ===============================================
                Trip list
            ================================================ */}

            <View
              style={
                styles.listCol
              }
            >
              {loading && (
                <View
                  style={
                    styles.loadingBox
                  }
                >
                  <ActivityIndicator
                    color={
                      Colors.primary
                    }
                  />

                  <Text
                    style={
                      styles.loadingText
                    }
                  >
                    여행 기록을
                    불러오는 중...
                  </Text>
                </View>
              )}

              {/* API 조회 실패 */}
              {!loading &&
                Boolean(
                  listLoadError,
                ) && (
                  <Text
                    style={
                      styles.emptyText
                    }
                  >
                    {
                      listLoadError
                    }
                  </Text>
                )}

              {/* 실제 여행 0개 */}
              {!loading &&
                !listLoadError &&
                !hasAny && (
                  <Text
                    style={
                      styles.emptyText
                    }
                  >
                    {keyword
                      ? '검색 결과가 없어요'
                      : '아직 등록된 여행이 없어요'}
                  </Text>
                )}

              {byYear.map(
                (
                  [
                    year,
                    items,
                  ],
                ) => (
                  <View
                    key={
                      year
                    }
                    style={
                      styles.yearGroup
                    }
                  >
                    <View
                      style={
                        styles.yearHeaderRow
                      }
                    >
                      <Text
                        style={
                          styles.yearLabel
                        }
                      >
                        {
                          year
                        }
                      </Text>
                    </View>

                    {items.map(
                      (
                        planner,
                      ) => (
                        <TripCard
                          key={
                            planner.plannerId
                          }
                          {...toCard(
                            planner,
                          )}
                          onPress={() => {
                            void openPlanner(
                              planner.plannerId,
                            );
                          }}
                          onMenuPress={() => {
                            setSortMenuOpen(
                              false,
                            );

                            setMenuOpenId(
                              (
                                current,
                              ) =>
                                current ===
                                planner.plannerId
                                  ? null
                                  : planner.plannerId,
                            );
                          }}
                          menuContent={
                            menuOpenId ===
                            planner.plannerId ? (
                              <View
                                style={
                                  styles.cardMenu
                                }
                              >
                                <Pressable
                                  onPress={(
                                    event,
                                  ) => {
                                    event.stopPropagation?.();

                                    void openEditModal(
                                      planner,
                                    );
                                  }}
                                  style={
                                    styles.cardMenuItem
                                  }
                                >
                                  <Text
                                    style={
                                      styles.editMenuText
                                    }
                                  >
                                    수정
                                  </Text>
                                </Pressable>

                                <View
                                  style={
                                    styles.cardMenuDivider
                                  }
                                />

                                <Pressable
                                  onPress={(
                                    event,
                                  ) => {
                                    event.stopPropagation?.();

                                    void removePlanner(
                                      planner.plannerId,
                                    );
                                  }}
                                  disabled={
                                    deletingId ===
                                    planner.plannerId
                                  }
                                  style={
                                    styles.cardMenuItem
                                  }
                                >
                                  <Text
                                    style={
                                      styles.deleteMenuText
                                    }
                                  >
                                    {deletingId ===
                                    planner.plannerId
                                      ? '삭제 중...'
                                      : '삭제'}
                                  </Text>
                                </Pressable>
                              </View>
                            ) : undefined
                          }
                        />
                      ),
                    )}
                  </View>
                ),
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* =====================================================
          Edit modal
      ====================================================== */}

      <Modal
        visible={
          editingPlanner !==
          null
        }
        transparent
        animationType="fade"
        onRequestClose={
          closeEditModal
        }
      >
        <View
          style={
            styles.modalBackdrop
          }
        >
          <Pressable
            style={
              styles.modalDismiss
            }
            onPress={
              closeEditModal
            }
          />

          <View
            style={
              styles.modalCard
            }
          >
            <View
              style={
                styles.modalHeader
              }
            >
              <View>
                <Text
                  style={
                    styles.modalTitle
                  }
                >
                  여행 정보 수정
                </Text>

                <Text
                  style={
                    styles.modalSubtitle
                  }
                >
                  여행의 대표 사진과
                  제목을 변경할 수 있어요
                </Text>
              </View>

              <Pressable
                onPress={
                  closeEditModal
                }
                style={
                  styles.closeButton
                }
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

            {editLoading ? (
              <View
                style={
                  styles.modalLoading
                }
              >
                <ActivityIndicator
                  color={
                    Colors.primary
                  }
                />

                <Text
                  style={
                    styles.loadingText
                  }
                >
                  여행 정보를
                  불러오는 중...
                </Text>
              </View>
            ) : (
              <ScrollView
                style={
                  styles.modalScroll
                }
                contentContainerStyle={
                  styles.modalScrollContent
                }
                showsVerticalScrollIndicator={
                  false
                }
              >
                <View
                  style={
                    styles.formSection
                  }
                >
                  <Text
                    style={
                      styles.formLabel
                    }
                  >
                    대표 사진
                  </Text>

                  <View
                    style={
                      styles.coverPreview
                    }
                  >
                    {Boolean(
                      editCoverImageUrl,
                    ) ? (
                      <Image
                        source={{
                          uri:
                            editCoverImageUrl as string,
                        }}
                        resizeMode="cover"
                        style={
                          styles.coverImage
                        }
                      />
                    ) : (
                      <View
                        style={
                          styles.coverPlaceholder
                        }
                      >
                        <Text
                          style={
                            styles.coverPlaceholderText
                          }
                        >
                          대표 사진이 없습니다
                        </Text>
                      </View>
                    )}

                    {imageUploading && (
                      <View
                        style={
                          styles.imageUploadingOverlay
                        }
                      >
                        <ActivityIndicator
                          color={
                            Colors.white
                          }
                        />

                        <Text
                          style={
                            styles.imageUploadingText
                          }
                        >
                          업로드 중...
                        </Text>
                      </View>
                    )}
                  </View>

                  <View
                    style={
                      styles.imageButtonRow
                    }
                  >
                    <Pressable
                      onPress={() => {
                        void changeCoverImage();
                      }}
                      disabled={
                        imageUploading
                      }
                      style={
                        styles.secondaryButton
                      }
                    >
                      <Text
                        style={
                          styles.secondaryButtonText
                        }
                      >
                        {editCoverImageUrl
                          ? '사진 변경'
                          : '사진 추가'}
                      </Text>
                    </Pressable>

                    {Boolean(
                      editCoverImageUrl,
                    ) && (
                      <Pressable
                        onPress={
                          removeCoverImage
                        }
                        disabled={
                          imageUploading
                        }
                        style={
                          styles.removeImageButton
                        }
                      >
                        <Text
                          style={
                            styles.removeImageText
                          }
                        >
                          사진 삭제
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                <View
                  style={
                    styles.formSection
                  }
                >
                  <Text
                    style={
                      styles.formLabel
                    }
                  >
                    제목
                  </Text>

                  <TextInput
                    value={
                      editTitle
                    }
                    onChangeText={
                      setEditTitle
                    }
                    placeholder="여행 제목을 입력해주세요"
                    placeholderTextColor={
                      Colors.primaryMuted
                    }
                    style={
                      styles.titleInput
                    }
                  />
                </View>

                <View
                  style={
                    styles.formSection
                  }
                >
                  <View
                    style={
                      styles.memberTitleRow
                    }
                  >
                    <Text
                      style={
                        styles.formLabel
                      }
                    >
                      멤버 목록
                    </Text>

                    <Text
                      style={
                        styles.memberCount
                      }
                    >
                      {
                        members.length
                      }
                      명
                    </Text>
                  </View>

                  <View
                    style={
                      styles.memberBox
                    }
                  >
                    {members.length ===
                    0 ? (
                      <Text
                        style={
                          styles.memberEmptyText
                        }
                      >
                        등록된 멤버가 없습니다.
                      </Text>
                    ) : (
                      members.map(
                        (
                          member,
                        ) => (
                          <View
                            key={
                              member.memberId
                            }
                            style={
                              styles.memberRow
                            }
                          >
                            <View
                              style={
                                styles.memberAvatar
                              }
                            >
                              <Text
                                style={
                                  styles.memberAvatarText
                                }
                              >
                                {member.nickname
                                  ?.trim()
                                  ?.slice(
                                    0,
                                    1,
                                  ) ||
                                  '?'}
                              </Text>
                            </View>

                            <View
                              style={
                                styles.memberInfo
                              }
                            >
                              <Text
                                style={
                                  styles.memberName
                                }
                              >
                                {
                                  member.nickname
                                }
                              </Text>

                              <Text
                                style={
                                  styles.memberEmail
                                }
                              >
                                {
                                  member.email
                                }
                              </Text>
                            </View>

                            <Text
                              style={
                                styles.memberRole
                              }
                            >
                              {member.role ===
                              'Owner'
                                ? '방장'
                                : '멤버'}
                            </Text>
                          </View>
                        ),
                      )
                    )}
                  </View>

                  <Text
                    style={
                      styles.memberHint
                    }
                  >
                    멤버 관리 기능은 추후
                    추가될 예정입니다.
                  </Text>
                </View>
              </ScrollView>
            )}

            {!editLoading && (
              <View
                style={
                  styles.modalFooter
                }
              >
                <Pressable
                  onPress={
                    closeEditModal
                  }
                  disabled={
                    saving
                  }
                  style={
                    styles.cancelButton
                  }
                >
                  <Text
                    style={
                      styles.cancelButtonText
                    }
                  >
                    취소
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    void savePlannerEdit();
                  }}
                  disabled={
                    saving ||
                    imageUploading
                  }
                  style={[
                    styles.saveButton,

                    (saving ||
                      imageUploading) &&
                      styles.buttonDisabled,
                  ]}
                >
                  {saving ? (
                    <ActivityIndicator
                      color={
                        Colors.white
                      }
                    />
                  ) : (
                    <Text
                      style={
                        styles.saveButtonText
                      }
                    >
                      저장
                    </Text>
                  )}
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </AppShell>
  );
}

/* =========================================================
 * Styles
 * ======================================================= */

const styles = {
  scroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 80,
  },

  page: {
    padding: 32,
    gap: 40,
    minHeight:
      '100%' as const,
  },

  headerRow: {
    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'flex-end' as const,

    gap: 24,

    zIndex: 30,
  },

  pageTitle: {
    fontFamily:
      FontFamily.logo,

    fontSize: 34,

    color:
      Colors.primary,
  },

  pageSubtitle: {
    fontFamily:
      FontFamily.regular,

    fontSize: 17,

    color:
      Colors.textBody,

    marginTop: 8,
  },

  headerActions: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap: 10,

    zIndex: 50,
  },

  searchRow: {
    flexDirection:
      'row' as const,

    gap: 8,
  },

  searchBox: {
    width: 350,

    height: 38,

    borderWidth: 1.5,

    borderColor:
      Colors.border,

    borderRadius: 8,

    justifyContent:
      'center' as const,

    paddingHorizontal: 18,

    backgroundColor:
      Colors.white,
  },

  searchInput: {
    fontFamily:
      FontFamily.regular,

    fontSize: 15,

    color:
      Colors.primary,

    outlineStyle:
      'none' as any,
  },

  searchButton: {
    width: 65,

    height: 38,

    backgroundColor:
      Colors.primary,

    borderRadius: 8,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  searchButtonLabel: {
    fontFamily:
      FontFamily.medium,

    fontSize: 15,

    color:
      Colors.white,
  },

  sortWrap: {
    position:
      'relative' as const,

    zIndex: 100,
  },

  sortButton: {
    minWidth: 140,

    height: 38,

    paddingHorizontal: 14,

    borderWidth: 1.5,

    borderColor:
      Colors.border,

    borderRadius: 8,

    backgroundColor:
      Colors.white,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,

    gap: 10,
  },

  sortButtonLabel: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.primary,
  },

  sortArrow: {
    fontFamily:
      FontFamily.regular,

    fontSize: 14,

    color:
      Colors.primaryMuted,
  },

  sortMenu: {
    position:
      'absolute' as const,

    top: 44,

    right: 0,

    width: 160,

    backgroundColor:
      Colors.white,

    borderWidth: 1,

    borderColor:
      Colors.border,

    borderRadius: 8,

    overflow:
      'hidden' as const,

    zIndex: 200,

    boxShadow:
      '0px 4px 14px rgba(0, 31, 97, 0.15)',
  },

  sortMenuItem: {
    minHeight: 42,

    justifyContent:
      'center' as const,

    paddingHorizontal: 14,
  },

  sortMenuText: {
    fontFamily:
      FontFamily.regular,

    fontSize: 14,

    color:
      Colors.textBody,
  },

  sortMenuTextActive: {
    fontFamily:
      FontFamily.semiBold,

    color:
      Colors.primary,
  },

  body: {
    flexDirection:
      'row' as const,

    alignItems:
      'flex-start' as const,

    gap: 62,
  },

  statsBox: {
    width: 270,

    height: 255,

    borderWidth: 1.5,

    borderColor:
      Colors.primaryMuted,

    borderStyle:
      'dashed' as const,

    borderRadius: 8,

    paddingHorizontal: 24,

    paddingTop: 22,
  },

  statsTitle: {
    fontFamily:
      FontFamily.medium,

    fontSize: 18,

    color:
      Colors.primary,

    textAlign:
      'center' as const,
  },

  statsDivider: {
    borderBottomWidth: 1,

    borderStyle:
      'dashed' as const,

    borderColor:
      Colors.primaryMuted,

    marginVertical: 16,
  },

  statsRow: {
    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'baseline' as const,

    paddingHorizontal: 6,
  },

  statsLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize: 22,

    color:
      Colors.primary,
  },

  statsValue: {
    fontFamily:
      FontFamily.bold,

    fontSize: 40,

    color:
      Colors.primary,
  },

  listCol: {
    flex: 1,

    gap: 38,

    zIndex: 10,
  },

  loadingBox: {
    paddingVertical: 40,

    alignItems:
      'center' as const,

    gap: 12,
  },

  loadingText: {
    fontFamily:
      FontFamily.regular,

    fontSize: 15,

    color:
      Colors.textBody,
  },

  emptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize: 17,

    color:
      Colors.textBody,

    paddingTop: 20,
  },

  yearGroup: {
    gap: 18,

    overflow:
      'visible' as const,
  },

  yearHeaderRow: {
    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'center' as const,
  },

  yearLabel: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 26,

    color:
      Colors.primary,
  },

  cardMenu: {
    minWidth: 130,
  },

  cardMenuItem: {
    minHeight: 42,

    justifyContent:
      'center' as const,

    paddingHorizontal: 16,
  },

  cardMenuDivider: {
    height: 1,

    backgroundColor:
      Colors.border,
  },

  editMenuText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.primary,
  },

  deleteMenuText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      '#C0392B',
  },

  modalBackdrop: {
    flex: 1,

    backgroundColor:
      'rgba(13, 36, 79, 0.28)',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    padding: 24,
  },

  modalDismiss: {
    position:
      'absolute' as const,

    left: 0,

    top: 0,

    right: 0,

    bottom: 0,
  },

  modalCard: {
    width: 620,

    maxWidth:
      '100%' as const,

    maxHeight:
      '88%' as const,

    backgroundColor:
      Colors.white,

    borderRadius: 16,

    borderWidth: 1,

    borderColor:
      Colors.border,

    overflow:
      'hidden' as const,

    boxShadow:
      '0px 12px 40px rgba(0, 31, 97, 0.18)',
  },

  modalHeader: {
    paddingHorizontal: 28,

    paddingTop: 26,

    paddingBottom: 22,

    borderBottomWidth: 1,

    borderBottomColor:
      Colors.border,

    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'flex-start' as const,
  },

  modalTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 24,

    color:
      Colors.primary,
  },

  modalSubtitle: {
    fontFamily:
      FontFamily.regular,

    fontSize: 14,

    color:
      Colors.textBody,

    marginTop: 6,
  },

  closeButton: {
    width: 32,

    height: 32,

    borderRadius: 16,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  closeButtonText: {
    fontFamily:
      FontFamily.regular,

    fontSize: 26,

    lineHeight: 28,

    color:
      Colors.primaryMuted,
  },

  modalScroll: {
    paddingHorizontal: 28,

    paddingTop: 24,
  },

  modalScrollContent: {
    paddingBottom: 16,
  },

  modalLoading: {
    minHeight: 300,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap: 12,
  },

  formSection: {
    marginBottom: 28,
  },

  formLabel: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 16,

    color:
      Colors.primary,

    marginBottom: 10,
  },

  coverPreview: {
    width:
      '100%' as const,

    height: 210,

    borderRadius: 10,

    overflow:
      'hidden' as const,

    backgroundColor:
      Colors.placeholder,

    borderWidth: 1,

    borderColor:
      Colors.border,

    position:
      'relative' as const,
  },

  coverImage: {
    width:
      '100%' as const,

    height:
      '100%' as const,
  },

  coverPlaceholder: {
    flex: 1,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  coverPlaceholderText: {
    fontFamily:
      FontFamily.regular,

    fontSize: 14,

    color:
      Colors.primaryMuted,
  },

  imageUploadingOverlay: {
    position:
      'absolute' as const,

    left: 0,

    top: 0,

    right: 0,

    bottom: 0,

    backgroundColor:
      'rgba(13, 36, 79, 0.45)',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap: 8,
  },

  imageUploadingText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.white,
  },

  imageButtonRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap: 10,

    marginTop: 12,
  },

  secondaryButton: {
    height: 38,

    paddingHorizontal: 18,

    borderRadius: 8,

    borderWidth: 1,

    borderColor:
      Colors.primary,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  secondaryButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.primary,
  },

  removeImageButton: {
    height: 38,

    paddingHorizontal: 14,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  removeImageText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      '#C0392B',
  },

  titleInput: {
    width:
      '100%' as const,

    height: 44,

    borderWidth: 1.5,

    borderColor:
      Colors.border,

    borderRadius: 8,

    paddingHorizontal: 14,

    fontFamily:
      FontFamily.regular,

    fontSize: 15,

    color:
      Colors.primary,

    outlineStyle:
      'none' as any,
  },

  memberTitleRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,
  },

  memberCount: {
    fontFamily:
      FontFamily.regular,

    fontSize: 13,

    color:
      Colors.primaryMuted,

    marginBottom: 10,
  },

  memberBox: {
    borderWidth: 1,

    borderColor:
      Colors.border,

    borderRadius: 8,

    overflow:
      'hidden' as const,
  },

  memberRow: {
    minHeight: 62,

    paddingHorizontal: 14,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap: 12,

    borderBottomWidth: 1,

    borderBottomColor:
      Colors.border,
  },

  memberAvatar: {
    width: 34,

    height: 34,

    borderRadius: 17,

    backgroundColor:
      Colors.placeholder,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },

  memberAvatarText: {
    fontFamily:
      FontFamily.semiBold,

    fontSize: 14,

    color:
      Colors.primary,
  },

  memberInfo: {
    flex: 1,
  },

  memberName: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.primary,
  },

  memberEmail: {
    fontFamily:
      FontFamily.regular,

    fontSize: 12,

    color:
      Colors.primaryMuted,

    marginTop: 2,
  },

  memberRole: {
    fontFamily:
      FontFamily.medium,

    fontSize: 12,

    color:
      Colors.primaryMuted,
  },

  memberEmptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize: 14,

    color:
      Colors.textBody,

    padding: 16,
  },

  memberHint: {
    fontFamily:
      FontFamily.regular,

    fontSize: 12,

    color:
      Colors.primaryMuted,

    marginTop: 8,
  },

  modalFooter: {
    paddingHorizontal: 28,

    paddingVertical: 20,

    borderTopWidth: 1,

    borderTopColor:
      Colors.border,

    flexDirection:
      'row' as const,

    justifyContent:
      'flex-end' as const,

    gap: 10,
  },

  cancelButton: {
    minWidth: 84,

    height: 40,

    borderWidth: 1,

    borderColor:
      Colors.border,

    borderRadius: 8,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    paddingHorizontal: 18,
  },

  cancelButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.textBody,
  },

  saveButton: {
    minWidth: 90,

    height: 40,

    borderRadius: 8,

    backgroundColor:
      Colors.primary,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    paddingHorizontal: 18,
  },

  saveButtonText: {
    fontFamily:
      FontFamily.medium,

    fontSize: 14,

    color:
      Colors.white,
  },

  buttonDisabled: {
    opacity: 0.55,
  },
};