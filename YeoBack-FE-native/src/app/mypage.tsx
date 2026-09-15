import {
  useFocusEffect,
  useRouter,
} from 'expo-router';

import {
  useCallback,
  useRef,
  useState,
} from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import Svg, {
  Circle,
  Path,
} from 'react-native-svg';

import {
  getMyPage,
  type MyPageResponse,
} from '@/api/auth';

import {
  getMyPlanners,
  type Planner,
} from '@/api/planner';

import {
  AppShell,
} from '@/components/common/AppShell';

import {
  IconBriefcase,
  IconFileText,
  IconMoreHorizontal,
} from '@/components/common/Icons';

import {
  FriendModal,
} from '@/components/mypage/FriendModal';

import {
  GuideCard,
} from '@/components/mypage/GuideCard';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  setActivePlannerIdImmediate,
  useActivePlannerId,
} from '@/hooks/useActivePlanner';

import {
  useFriends,
} from '@/hooks/useFriends';


const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,

  ...(width !== undefined
    ? { width }
    : {}),

  ...(height !== undefined
    ? { height }
    : {}),
});


const MUTED_GRAY =
  '#9C9C9C';

const TRIP_CARD_W =
  300;

const TRIP_CARD_GAP =
  16;

const TRIP_CARDS_VISIBLE =
  3;

const TRIP_SCROLL_W =
  TRIP_CARDS_VISIBLE *
    TRIP_CARD_W +
  (
    TRIP_CARDS_VISIBLE -
    1
  ) *
    TRIP_CARD_GAP;


const dot = (
  iso?: string | null,
) =>
  iso
    ? iso.replaceAll(
        '-',
        '.',
      )
    : '';


const getTodayString =
  () => {

    const today =
      new Date();

    const year =
      today.getFullYear();

    const month =
      String(
        today.getMonth() + 1,
      ).padStart(
        2,
        '0',
      );

    const day =
      String(
        today.getDate(),
      ).padStart(
        2,
        '0',
      );

    return `${year}-${month}-${day}`;
  };


const getPlannerCoverImage =
  (
    planner: Planner,
  ) => {

    const data =
      planner as Planner & {
        coverImageUrl?: string | null;
        coverImage?: string | null;
      };

    return (
      data.coverImageUrl ??
      data.coverImage ??
      null
    );
  };


/* =========================================================
 * Settings Gear SVG
 * ======================================================= */

type SettingsGearIconProps = {
  size?: number;
  color?: string;
};


function SettingsGearIcon({
  size = 23,
  color = Colors.primary,
}: SettingsGearIconProps) {

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
    >
      <Path
        d="
          M24 4
          H40
          L42.2 12

          C44.1 12.7
          46 13.8
          47.6 15

          L55.6 12.8

          L63 25.5

          L57.1 31.2

          C57.2 31.8
          57.2 32.2
          57.1 32.8

          L63 38.5

          L55.6 51.2

          L47.6 49

          C46 50.2
          44.1 51.3
          42.2 52

          L40 60

          H24

          L21.8 52

          C19.9 51.3
          18 50.2
          16.4 49

          L8.4 51.2

          L1 38.5

          L6.9 32.8

          C6.8 32.2
          6.8 31.8
          6.9 31.2

          L1 25.5

          L8.4 12.8

          L16.4 15

          C18 13.8
          19.9 12.7
          21.8 12

          Z
        "
        stroke={color}
        strokeWidth={4.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      <Circle
        cx="32"
        cy="32"
        r="10"
        stroke={color}
        strokeWidth={4.4}
      />
    </Svg>
  );
}


export default function MyPageScreen() {

  const router =
    useRouter();

  const [
    activePlannerId,
  ] =
    useActivePlannerId();


  /* =========================================================
   * Profile
   * ======================================================= */

  const [
    me,
    setMe,
  ] =
    useState<MyPageResponse | null>(
      null,
    );


  /* =========================================================
   * Planner list
   * ======================================================= */

  const [
    planners,
    setPlanners,
  ] =
    useState<Planner[]>(
      [],
    );

  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );


  /* =========================================================
   * Trip card menu
   * ======================================================= */

  const [
    menuOpenId,
    setMenuOpenId,
  ] =
    useState<number | null>(
      null,
    );


  /* =========================================================
   * Friend management
   * ======================================================= */

  const [
    friendModalOpen,
    setFriendModalOpen,
  ] =
    useState(
      false,
    );

  const [
    focusFriendInput,
    setFocusFriendInput,
  ] =
    useState(
      false,
    );

  const {
    friends,
    friendCount,
    loading: friendsLoading,
    actionLoading: friendActionLoading,
    error: friendError,
    loadFriends,
    sendRequest,
    removeFriend,
  } =
    useFriends();


  const openFriendList =
    () => {

      setFocusFriendInput(
        false,
      );

      setFriendModalOpen(
        true,
      );
    };


  const openFriendAdd =
    () => {

      setFocusFriendInput(
        true,
      );

      setFriendModalOpen(
        true,
      );
    };


  const closeFriendModal =
    () => {

      setFriendModalOpen(
        false,
      );

      setFocusFriendInput(
        false,
      );
    };


  /* =========================================================
   * Trip horizontal scroll
   * ======================================================= */

  const tripScrollRef =
    useRef<ScrollView>(
      null,
    );

  const [
    tripScrollX,
    setTripScrollX,
  ] =
    useState(
      0,
    );


  /* =========================================================
   * Load MyPage data
   * ======================================================= */

  useFocusEffect(
    useCallback(
      () => {

        let cancelled =
          false;

        const load =
          async () => {

            setLoading(
              true,
            );

            try {

              const [
                myPageResult,
                plannerResult,
              ] =
                await Promise.allSettled(
                  [
                    getMyPage(),
                    getMyPlanners(),
                  ],
                );


              if (
                cancelled
              ) {
                return;
              }


              if (
                myPageResult.status ===
                'fulfilled'
              ) {

                setMe(
                  myPageResult.value,
                );

              } else {

                console.error(
                  '마이페이지 사용자 정보 조회 실패:',
                  myPageResult.reason,
                );
              }


              if (
                plannerResult.status ===
                'fulfilled'
              ) {

                setPlanners(
                  Array.isArray(
                    plannerResult.value,
                  )
                    ? plannerResult.value
                    : [],
                );

              } else {

                console.error(
                  '내 여행 목록 조회 실패:',
                  plannerResult.reason,
                );

                setPlanners(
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


        return () => {

          cancelled =
            true;
        };
      },
      [],
    ),
  );


  /* =========================================================
   * Planner stats
   * ======================================================= */

  const todayStr =
    getTodayString();


  const sortedPlanners =
    [
      ...planners,
    ].sort(
      (
        a,
        b,
      ) => {

        const aSelected =
          a.plannerId ===
          activePlannerId;

        const bSelected =
          b.plannerId ===
          activePlannerId;


        if (
          aSelected !==
          bSelected
        ) {

          return aSelected
            ? -1
            : 1;
        }


        return (
          b.startDate ?? ''
        ).localeCompare(
          a.startDate ?? '',
        );
      },
    );


  const completedCount =
    planners.filter(
      (
        planner,
      ) =>
        Boolean(
          planner.endDate,
        ) &&
        planner.endDate <
          todayStr,
    ).length;


  const hasMoreTrips =
    sortedPlanners.length >
    TRIP_CARDS_VISIBLE;


  /* =========================================================
   * Open trip
   * ======================================================= */

  const openTrip =
    async (
      plannerId?: number,
    ) => {

      if (
        plannerId != null
      ) {

        await setActivePlannerIdImmediate(
          plannerId,
        );

        router.push(
          '/planner/timeline',
        );

        return;
      }


      router.push(
        '/planner/new',
      );
    };


  /* =========================================================
   * Profile display
   * ======================================================= */

  const nickname =
    me?.nickname?.trim() ||
    'USER';


  const profileInitial =
    nickname
      .charAt(
        0,
      )
      .toUpperCase();


  return (
    <AppShell
      activeRoute="/mypage"
      flexContent
    >
      <ScrollView
        style={
          styles.fill
        }
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={
          false
        }
      >
        <View
          style={
            styles.page
          }
        >
          {/* ===================================================
              Header + Settings
          =================================================== */}

          <View
            style={
              styles.headerRow
            }
          >
            <View
              style={
                styles.headerBlock
              }
            >
              <Text
                style={
                  styles.title
                }
              >
                마이 페이지
              </Text>

              <Text
                style={
                  styles.subtitle
                }
              >
                그동안의 내 기록을 확인해 보세요
              </Text>
            </View>


            <Pressable
              onPress={() =>
                router.push(
                  '/settings',
                )
              }
              hitSlop={
                10
              }
              style={({
                pressed,
              }) => [
                styles.settingsButton,

                pressed &&
                  styles.settingsButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="설정"
            >
              <SettingsGearIcon
                size={
                  23
                }
                color={
                  Colors.primary
                }
              />
            </Pressable>
          </View>


          {/* ===================================================
              Profile
          =================================================== */}

          <View
            style={
              styles.profileRow
            }
          >
            {/* 프로필 이미지 - 기존 유지 */}

            <View
              style={
                styles.profileAvatar
              }
            >
              {me?.profileImage ? (
                <Image
                  source={{
                    uri:
                      me.profileImage,
                  }}
                  style={
                    styles.profileImage
                  }
                  resizeMode="cover"
                />
              ) : (
                <Text
                  style={
                    styles.profileInitial
                  }
                >
                  {
                    profileInitial
                  }
                </Text>
              )}
            </View>


            {/* 사용자 정보 */}

            <View
              style={
                styles.userInfoCol
              }
            >
              <View
                style={
                  styles.userNameRow
                }
              >
                <Text
                  style={
                    styles.userName
                  }
                >
                  {
                    nickname
                  }
                </Text>

                {me?.email && (
                  <Text
                    style={
                      styles.userEmail
                    }
                  >
                    {
                      me.email
                    }
                  </Text>
                )}
              </View>


              {/* ===============================================
                  여행 계획 / 여행 완료 / 친구
              =============================================== */}

              <View
                style={
                  styles.statsRow
                }
              >
                {/* 여행 계획 */}

                <View
                  style={
                    styles.statGroup
                  }
                >
                  <Text
                    style={
                      styles.statNumber
                    }
                  >
                    {
                      planners.length
                    }
                  </Text>

                  <Text
                    style={
                      styles.statLabel
                    }
                  >
                    여행 계획
                  </Text>
                </View>


                <View
                  style={
                    styles.statDivider
                  }
                />


                {/* 여행 완료 */}

                <View
                  style={
                    styles.statGroup
                  }
                >
                  <Text
                    style={
                      styles.statNumber
                    }
                  >
                    {
                      completedCount
                    }
                  </Text>

                  <Text
                    style={
                      styles.statLabel
                    }
                  >
                    여행 완료
                  </Text>
                </View>


                <View
                  style={
                    styles.statDivider
                  }
                />


                {/* 친구 */}

                <View
                  style={
                    styles.statGroup
                  }
                >
                  <Pressable
                    onPress={
                      openFriendList
                    }
                    style={({
                      pressed,
                    }) => [
                      styles.friendCountButton,

                      pressed &&
                        styles.profileActionPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`친구 ${friendCount}명`}
                  >
                    <Text
                      style={
                        styles.statNumber
                      }
                    >
                      {
                        friendCount
                      }
                    </Text>
                  </Pressable>


                  <View
                    style={
                      styles.friendLabelRow
                    }
                  >
                    <Pressable
                      onPress={
                        openFriendList
                      }
                      style={({
                        pressed,
                      }) => [
                        pressed &&
                          styles.profileActionPressed,
                      ]}
                    >
                      <Text
                        style={
                          styles.statLabel
                        }
                      >
                        친구
                      </Text>
                    </Pressable>


                    <Pressable
                      onPress={
                        openFriendAdd
                      }
                      hitSlop={
                        8
                      }
                      style={({
                        pressed,
                      }) => [
                        styles.friendAddButton,

                        pressed &&
                          styles.profileActionPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="친구 추가"
                    >
                      <Text
                        style={
                          styles.friendAddText
                        }
                      >
                        +
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </View>


          <View
            style={
              styles.divider
            }
          />


          {/* ===================================================
              My Trips
          =================================================== */}

          <View
            style={
              styles.section
            }
          >
            <View
              style={
                styles.sectionHeaderRow
              }
            >
              <IconBriefcase
                size={
                  22
                }
                color={
                  Colors.primary
                }
              />

              <Text
                style={
                  styles.sectionTitle
                }
              >
                내 여행
              </Text>
            </View>


            {loading ? (
              <View
                style={
                  styles.emptyTripCard
                }
              >
                <Text
                  style={
                    styles.emptyText
                  }
                >
                  여행 기록을 불러오는 중이에요.
                </Text>
              </View>
            ) : sortedPlanners.length ===
              0 ? (
              <Pressable
                style={
                  styles.emptyTripCard
                }
                onPress={() =>
                  openTrip()
                }
              >
                <View
                  style={
                    styles.emptyTripImage
                  }
                >
                  <Text
                    style={
                      styles.emptyTripPlus
                    }
                  >
                    +
                  </Text>
                </View>

                <View
                  style={
                    styles.emptyTripContent
                  }
                >
                  <Text
                    style={
                      styles.tripTitle
                    }
                  >
                    여행을 만들어보세요
                  </Text>

                  <Text
                    style={
                      styles.emptyText
                    }
                  >
                    새로운 여행 계획을 시작할 수 있어요.
                  </Text>
                </View>
              </Pressable>
            ) : (
              <View
                style={
                  styles.tripsRow
                }
              >
                {hasMoreTrips && (
                  <Pressable
                    style={
                      styles.tripScrollArrow
                    }
                    onPress={() =>
                      tripScrollRef.current?.scrollTo(
                        {
                          x:
                            Math.max(
                              0,
                              tripScrollX -
                                (
                                  TRIP_CARD_W +
                                  TRIP_CARD_GAP
                                ),
                            ),

                          animated:
                            true,
                        },
                      )
                    }
                  >
                    <Text
                      style={
                        styles.tripScrollArrowText
                      }
                    >
                      ‹
                    </Text>
                  </Pressable>
                )}


                <ScrollView
                  ref={
                    tripScrollRef
                  }
                  horizontal
                  showsHorizontalScrollIndicator={
                    false
                  }
                  onScroll={(
                    event,
                  ) =>
                    setTripScrollX(
                      event
                        .nativeEvent
                        .contentOffset
                        .x,
                    )
                  }
                  scrollEventThrottle={
                    16
                  }
                  style={{
                    width:
                      TRIP_SCROLL_W,
                  }}
                  contentContainerStyle={{
                    gap:
                      TRIP_CARD_GAP,
                  }}
                >
                  {sortedPlanners.map(
                    (
                      trip,
                    ) => {

                      const isSelected =
                        trip.plannerId ===
                        activePlannerId;


                      const coverImage =
                        getPlannerCoverImage(
                          trip,
                        );


                      return (
                        <Pressable
                          key={
                            trip.plannerId
                          }
                          style={[
                            {
                              width:
                                TRIP_CARD_W,

                              height:
                                120,
                            },

                            styles.tripCard,
                          ]}
                          onPress={() =>
                            openTrip(
                              trip.plannerId,
                            )
                          }
                        >
                          {coverImage ? (
                            <Image
                              source={{
                                uri:
                                  coverImage,
                              }}
                              style={abs(
                                0,
                                0,
                                113,
                                120,
                              )}
                              resizeMode="cover"
                            />
                          ) : (
                            <View
                              style={[
                                abs(
                                  0,
                                  0,
                                  113,
                                  120,
                                ),

                                styles.tripImagePlaceholder,
                              ]}
                            >
                              <IconBriefcase
                                size={
                                  28
                                }
                                color={
                                  Colors.primaryMuted
                                }
                              />
                            </View>
                          )}


                          <Text
                            style={[
                              abs(
                                132,
                                15,
                                130,
                                22,
                              ),

                              styles.tripTitle,
                            ]}
                            numberOfLines={
                              1
                            }
                          >
                            {
                              trip.title
                            }
                          </Text>


                          <Pressable
                            style={abs(
                              266,
                              10,
                              24,
                              24,
                            )}
                            onPress={(
                              event,
                            ) => {

                              event.stopPropagation();


                              setMenuOpenId(
                                (
                                  current,
                                ) =>
                                  current ===
                                  trip.plannerId
                                    ? null
                                    : trip.plannerId,
                              );
                            }}
                          >
                            <IconMoreHorizontal
                              size={
                                20
                              }
                              color={
                                Colors.primaryMuted
                              }
                            />
                          </Pressable>


                          {menuOpenId ===
                            trip.plannerId && (
                            <View
                              style={[
                                abs(
                                  206,
                                  34,
                                  84,
                                  66,
                                ),

                                styles.tripMenu,
                              ]}
                            >
                              <Pressable
                                style={
                                  styles.tripMenuRow
                                }
                                onPress={async (
                                  event,
                                ) => {

                                  event.stopPropagation();

                                  setMenuOpenId(
                                    null,
                                  );

                                  await setActivePlannerIdImmediate(
                                    trip.plannerId,
                                  );

                                  router.push(
                                    '/planner/timeline',
                                  );
                                }}
                              >
                                <Text
                                  style={
                                    styles.tripMenuText
                                  }
                                >
                                  일정 보기
                                </Text>
                              </Pressable>


                              <Pressable
                                style={
                                  styles.tripMenuRow
                                }
                                onPress={async (
                                  event,
                                ) => {

                                  event.stopPropagation();

                                  setMenuOpenId(
                                    null,
                                  );

                                  await setActivePlannerIdImmediate(
                                    trip.plannerId,
                                  );

                                  router.push(
                                    '/map',
                                  );
                                }}
                              >
                                <Text
                                  style={
                                    styles.tripMenuText
                                  }
                                >
                                  지도 보기
                                </Text>
                              </Pressable>
                            </View>
                          )}


                          <Text
                            style={[
                              abs(
                                132,
                                43,
                                160,
                                18,
                              ),

                              styles.tripDate,
                            ]}
                          >
                            {dot(
                              trip.startDate,
                            )}
                            {' - '}
                            {dot(
                              trip.endDate,
                            ).slice(
                              5,
                            )}
                          </Text>


                          {isSelected && (
                            <View
                              style={
                                styles.ongoingBadge
                              }
                            >
                              <View
                                style={
                                  styles.ongoingDot
                                }
                              />

                              <Text
                                style={
                                  styles.ongoingBadgeText
                                }
                              >
                                보는 중
                              </Text>
                            </View>
                          )}
                        </Pressable>
                      );
                    },
                  )}
                </ScrollView>


                {hasMoreTrips && (
                  <Pressable
                    style={
                      styles.tripScrollArrow
                    }
                    onPress={() =>
                      tripScrollRef.current?.scrollTo(
                        {
                          x:
                            tripScrollX +
                            (
                              TRIP_CARD_W +
                              TRIP_CARD_GAP
                            ),

                          animated:
                            true,
                        },
                      )
                    }
                  >
                    <Text
                      style={
                        styles.tripScrollArrowText
                      }
                    >
                      ›
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>


          {/* ===================================================
              Guide
          =================================================== */}

          <View
            style={
              styles.section
            }
          >
            <View
              style={
                styles.sectionHeaderRow
              }
            >
              <IconFileText
                size={
                  22
                }
                color={
                  Colors.primary
                }
              />

              <Text
                style={
                  styles.sectionTitle
                }
              >
                여행 가이드북
              </Text>
            </View>


            <View
              style={
                styles.guideRow
              }
            >
              <GuideCard
                image={require(
                  '../../assets/images/mypage/guide-bus.jpeg'
                )}
                label="버스·기차 이용 수칙"
                style={{
                  width:
                    169,

                  height:
                    207,
                }}
              />


              <GuideCard
                image={require(
                  '../../assets/images/mypage/guide-checklist.png'
                )}
                label="여행 체크리스트"
                style={{
                  width:
                    183,

                  height:
                    216,
                }}
              />
            </View>
          </View>
        </View>
      </ScrollView>


      {/* =====================================================
          Friend Modal
      ===================================================== */}

      <FriendModal
        visible={
          friendModalOpen
        }
        focusInput={
          focusFriendInput
        }
        friends={
          friends
        }
        loading={
          friendsLoading
        }
        actionLoading={
          friendActionLoading
        }
        error={
          friendError
        }
        onClose={
          closeFriendModal
        }
        onSendRequest={
          sendRequest
        }
        onRemoveFriend={
          removeFriend
        }
        onRefresh={
          loadFriends
        }
      />
    </AppShell>
  );
}


const styles = {

  fill: {
    flex:
      1,
  },


  scrollContent: {
    minHeight:
      '100%' as const,
  },


  page: {
    padding:
      32,

    gap:
      28,
  },


  /* =========================================================
   * Header
   * ======================================================= */

  headerRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'flex-start' as const,

    justifyContent:
      'space-between' as const,
  },


  headerBlock: {
    gap:
      8,
  },


  title: {
    fontFamily:
      FontFamily.logo,

    fontSize:
      28,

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


  /* =========================================================
   * Settings
   * ======================================================= */

  settingsButton: {
    width:
      34,

    height:
      34,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    marginTop:
      1,
  },


  settingsButtonPressed: {
    opacity:
      0.5,

    transform: [
      {
        scale:
          0.95,
      },
    ],
  },


  /* =========================================================
   * Profile
   * ======================================================= */

  profileRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      32,
  },


  profileAvatar: {
    width:
      85,

    height:
      85,

    borderRadius:
      43,

    backgroundColor:
      '#EEF2F7',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.08)',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    overflow:
      'hidden' as const,
  },


  profileImage: {
    width:
      '100%' as const,

    height:
      '100%' as const,
  },


  profileInitial: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      28,

    color:
      Colors.primaryMuted,
  },


  userInfoCol: {
    gap:
      14,
  },


  userNameRow: {
    gap:
      3,
  },


  userName: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      20,

    color:
      Colors.primary,
  },


  userEmail: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      MUTED_GRAY,
  },


  /* =========================================================
   * Stats
   * ======================================================= */

  statsRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    height:
      42,

    gap:
      18,
  },


  statGroup: {
    width:
      68,

    height:
      42,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap:
      3,
  },


  statDivider: {
    width:
      1,

    height:
      32,

    backgroundColor:
      'rgba(0, 31, 97, 0.18)',
  },


  statNumber: {
    fontFamily:
      FontFamily.bold,

    fontSize:
      18,

    lineHeight:
      20,

    color:
      Colors.primary,

    textAlign:
      'center' as const,
  },


  statLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      11,

    lineHeight:
      14,

    color:
      Colors.primary,

    textAlign:
      'center' as const,
  },


  /* =========================================================
   * Friend stat
   * ======================================================= */

  friendCountButton: {
    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  friendLabelRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap:
      4,
  },


  friendAddButton: {
  alignItems:
    'center' as const,

  justifyContent:
    'center' as const,

  paddingHorizontal:
    1,

  // + 위치 살짝 위로
  transform: [
    {
      translateY: 0,
    },
  ],
},

friendAddText: {
  // 기존 medium보다 얇게
  fontFamily:
    FontFamily.regular,

  fontSize:
    13,

  lineHeight:
    13,

  color:
    Colors.primary,
},


  profileActionPressed: {
    opacity:
      0.5,
  },


  divider: {
    height:
      1,

    backgroundColor:
      'rgba(0, 31, 97, 0.18)',
  },


  /* =========================================================
   * Common section
   * ======================================================= */

  section: {
    gap:
      17,
  },


  sectionHeaderRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      13,
  },


  sectionTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      20,

    color:
      Colors.primary,

    textDecorationLine:
      'underline' as const,
  },


  /* =========================================================
   * Trips
   * ======================================================= */

  tripsRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      4,
  },


  tripCard: {
    backgroundColor:
      Colors.white,

    borderRadius:
      10,

    overflow:
      'hidden' as const,

    boxShadow:
      '0px 4px 12px rgba(0, 31, 97, 0.12)',
  },


  tripImagePlaceholder: {
    backgroundColor:
      '#EEF2F7',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  tripMenu: {
    backgroundColor:
      Colors.white,

    borderRadius:
      8,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    boxShadow:
      '0px 4px 12px rgba(0, 31, 97, 0.15)',

    overflow:
      'hidden' as const,

    zIndex:
      10,
  },


  tripMenuRow: {
    flex:
      1,

    justifyContent:
      'center' as const,

    paddingHorizontal:
      12,
  },


  tripMenuText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      Colors.primary,
  },


  tripTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      18,

    color:
      Colors.primary,
  },


  tripDate: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      14,

    color:
      MUTED_GRAY,
  },


  tripScrollArrow: {
    width:
      24,

    height:
      24,

    borderRadius:
      12,

    borderWidth:
      1,

    borderColor:
      Colors.primaryMuted,

    backgroundColor:
      Colors.white,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    boxShadow:
      '0px 2px 8px rgba(0, 31, 97, 0.12)',
  },


  tripScrollArrowText: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      14,

    color:
      Colors.primary,
  },


  /* =========================================================
   * 보는 중
   * ======================================================= */

  ongoingBadge: {
    position:
      'absolute' as const,

    right:
      14,

    bottom:
      11,

    height:
      24,

    paddingHorizontal:
      10,

    borderRadius:
      12,

    backgroundColor:
      Colors.primary,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    gap:
      5,
  },


  ongoingDot: {
    width:
      5,

    height:
      5,

    borderRadius:
      3,

    backgroundColor:
      Colors.white,
  },


  ongoingBadgeText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      11,

    lineHeight:
      14,

    color:
      Colors.white,
  },


  emptyTripCard: {
    width:
      330,

    minHeight:
      120,

    borderRadius:
      10,

    backgroundColor:
      Colors.white,

    boxShadow:
      '0px 4px 12px rgba(0, 31, 97, 0.10)',

    flexDirection:
      'row' as const,

    overflow:
      'hidden' as const,
  },


  emptyTripImage: {
    width:
      113,

    minHeight:
      120,

    backgroundColor:
      '#EEF2F7',

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  emptyTripPlus: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      32,

    color:
      Colors.primaryMuted,
  },


  emptyTripContent: {
    flex:
      1,

    paddingHorizontal:
      18,

    justifyContent:
      'center' as const,

    gap:
      8,
  },


  emptyText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      MUTED_GRAY,
  },


  /* =========================================================
   * Guide
   * ======================================================= */

  guideRow: {
    flexDirection:
      'row' as const,

    gap:
      32,
  },
};