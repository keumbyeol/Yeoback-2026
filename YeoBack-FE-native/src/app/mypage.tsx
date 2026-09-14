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


/**
 * "2026-07-11"
 * ->
 * "2026.07.11"
 */
const dot = (
  iso?: string | null,
) =>
  iso
    ? iso.replaceAll(
        '-',
        '.',
      )
    : '';


/**
 * 로컬 날짜 기준 오늘
 */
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


/**
 * Planner 타입에 따라
 * coverImageUrl / coverImage
 * 둘 중 있는 값을 사용.
 */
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
 *
 * 별도 이미지 파일 없이
 * mypage.tsx 내부에서 직접 렌더링.
 * ======================================================= */

type SettingsGearIconProps = {
  size?: number;
  color?: string;
};


function SettingsGearIcon({
  size = 38,
  color = Colors.primary,
}: SettingsGearIconProps) {

  return (
    <Svg
      width={
        size
      }
      height={
        size
      }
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
        stroke={
          color
        }
        strokeWidth={
          5.2
        }
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      <Circle
        cx="32"
        cy="32"
        r="10"
        stroke={
          color
        }
        strokeWidth={
          5.2
        }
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
    useState<
      number | null
    >(
      null,
    );


  /* =========================================================
   * Friend management
   * ======================================================= */

  const [
    friendPanelOpen,
    setFriendPanelOpen,
  ] =
    useState(
      false,
    );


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
              Header
          =================================================== */}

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


          {/* ===================================================
              Profile
          =================================================== */}

          <View
            style={
              styles.profileRow
            }
          >
            <View
              style={
                styles.profileLeft
              }
            >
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


                <View
                  style={
                    styles.statsRow
                  }
                >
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
                </View>
              </View>
            </View>


            {/* 설정 버튼 */}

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
                  38
                }
                color={
                  Colors.primary
                }
              />
            </Pressable>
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
                          {/* 여행 대표 이미지 */}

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


                          {/* 제목 */}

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


                          {/* 메뉴 버튼 */}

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


                          {/* 메뉴 */}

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


                          {/* 날짜 */}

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


                          {/* 보는 중 배지 */}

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
              Friends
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
              <View
                style={
                  styles.friendSectionIcon
                }
              >
                <Text
                  style={
                    styles.friendSectionIconText
                  }
                >
                  ♡
                </Text>
              </View>

              <Text
                style={
                  styles.sectionTitle
                }
              >
                친구 관리
              </Text>
            </View>


            <Pressable
              style={
                styles.friendCard
              }
              onPress={() =>
                setFriendPanelOpen(
                  (
                    current,
                  ) =>
                    !current,
                )
              }
            >
              <View
                style={
                  styles.friendCardLeft
                }
              >
                <View
                  style={
                    styles.friendAvatarStack
                  }
                >
                  <View
                    style={[
                      styles.friendAvatar,
                      {
                        left:
                          0,
                      },
                    ]}
                  >
                    <Text
                      style={
                        styles.friendAvatarText
                      }
                    >
                      +
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.friendAvatar,
                      {
                        left:
                          24,
                      },
                    ]}
                  >
                    <Text
                      style={
                        styles.friendAvatarText
                      }
                    >
                      +
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.friendAvatar,
                      {
                        left:
                          48,
                      },
                    ]}
                  >
                    <Text
                      style={
                        styles.friendAvatarText
                      }
                    >
                      +
                    </Text>
                  </View>
                </View>


                <View
                  style={
                    styles.friendTextArea
                  }
                >
                  <Text
                    style={
                      styles.friendTitle
                    }
                  >
                    친구 목록 관리
                  </Text>

                  <Text
                    style={
                      styles.friendDescription
                    }
                  >
                    친구 추가와 여행 초대를 한 곳에서 관리해요.
                  </Text>
                </View>
              </View>


              <Text
                style={
                  styles.friendArrow
                }
              >
                {friendPanelOpen
                  ? '⌃'
                  : '›'}
              </Text>
            </Pressable>


            {friendPanelOpen && (
              <View
                style={
                  styles.friendPanel
                }
              >
                <View
                  style={
                    styles.friendPanelRow
                  }
                >
                  <View>
                    <Text
                      style={
                        styles.friendPanelTitle
                      }
                    >
                      내 친구
                    </Text>

                    <Text
                      style={
                        styles.friendPanelDescription
                      }
                    >
                      친구 API 연결 후 친구 목록이 표시돼요.
                    </Text>
                  </View>

                  <View
                    style={
                      styles.friendPreparingBadge
                    }
                  >
                    <Text
                      style={
                        styles.friendPreparingText
                      }
                    >
                      준비 중
                    </Text>
                  </View>
                </View>


                <View
                  style={
                    styles.friendPanelDivider
                  }
                />


                <View
                  style={
                    styles.friendFutureActions
                  }
                >
                  <View
                    style={
                      styles.friendFutureItem
                    }
                  >
                    <Text
                      style={
                        styles.friendFutureTitle
                      }
                    >
                      친구 추가
                    </Text>

                    <Text
                      style={
                        styles.friendFutureText
                      }
                    >
                      이메일 또는 닉네임으로 친구 찾기
                    </Text>
                  </View>


                  <View
                    style={
                      styles.friendFutureItem
                    }
                  >
                    <Text
                      style={
                        styles.friendFutureTitle
                      }
                    >
                      친구 요청
                    </Text>

                    <Text
                      style={
                        styles.friendFutureText
                      }
                    >
                      받은 요청과 보낸 요청 관리
                    </Text>
                  </View>


                  <View
                    style={
                      styles.friendFutureItem
                    }
                  >
                    <Text
                      style={
                        styles.friendFutureTitle
                      }
                    >
                      여행 초대
                    </Text>

                    <Text
                      style={
                        styles.friendFutureText
                      }
                    >
                      플래너에 친구를 바로 초대
                    </Text>
                  </View>
                </View>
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
   * Profile
   * ======================================================= */

  profileRow: {
    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'center' as const,
  },


  profileLeft: {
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
      15,
  },


  userNameRow: {
    gap:
      4,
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


  statsRow: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      15,
  },


  statGroup: {
    gap:
      4,
  },


  statDivider: {
    width:
      1,

    height:
      30,

    backgroundColor:
      Colors.primaryMuted,
  },


  statNumber: {
    fontFamily:
      FontFamily.bold,

    fontSize:
      20,

    color:
      Colors.primary,
  },


  statLabel: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      12,

    color:
      MUTED_GRAY,
  },


  /* =========================================================
   * Settings
   * ======================================================= */

  settingsButton: {
    width:
      52,

    height:
      52,

    borderRadius:
      26,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  settingsButtonPressed: {
    opacity:
      0.55,

    transform: [
      {
        scale:
          0.96,
      },
    ],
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
   * Friends
   * ======================================================= */

  friendSectionIcon: {
    width:
      22,

    height:
      22,

    borderRadius:
      11,

    borderWidth:
      1.5,

    borderColor:
      Colors.primary,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  friendSectionIconText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      12,

    color:
      Colors.primary,
  },


  friendCard: {
    maxWidth:
      650,

    minHeight:
      92,

    paddingHorizontal:
      20,

    paddingVertical:
      16,

    borderRadius:
      12,

    backgroundColor:
      'rgba(255, 255, 255, 0.75)',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.10)',

    boxShadow:
      '0px 3px 12px rgba(0, 31, 97, 0.08)',

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,
  },


  friendCardLeft: {
    flex:
      1,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      22,
  },


  friendAvatarStack: {
    width:
      86,

    height:
      42,

    position:
      'relative' as const,
  },


  friendAvatar: {
    position:
      'absolute' as const,

    top:
      2,

    width:
      38,

    height:
      38,

    borderRadius:
      19,

    backgroundColor:
      '#EEF3FA',

    borderWidth:
      2,

    borderColor:
      Colors.white,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,
  },


  friendAvatarText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      17,

    color:
      Colors.primaryMuted,
  },


  friendTextArea: {
    flex:
      1,

    gap:
      5,
  },


  friendTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      16,

    color:
      Colors.primary,
  },


  friendDescription: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      13,

    color:
      MUTED_GRAY,
  },


  friendArrow: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      22,

    color:
      Colors.primaryMuted,
  },


  friendPanel: {
    maxWidth:
      650,

    padding:
      18,

    borderRadius:
      12,

    backgroundColor:
      'rgba(247, 250, 255, 0.9)',

    borderWidth:
      1,

    borderColor:
      'rgba(0, 31, 97, 0.08)',

    gap:
      14,
  },


  friendPanelRow: {
    flexDirection:
      'row' as const,

    justifyContent:
      'space-between' as const,

    alignItems:
      'center' as const,
  },


  friendPanelTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      15,

    color:
      Colors.primary,
  },


  friendPanelDescription: {
    marginTop:
      4,

    fontFamily:
      FontFamily.regular,

    fontSize:
      12,

    color:
      MUTED_GRAY,
  },


  friendPreparingBadge: {
    paddingHorizontal:
      10,

    paddingVertical:
      5,

    borderRadius:
      12,

    backgroundColor:
      'rgba(0, 31, 97, 0.07)',
  },


  friendPreparingText: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      11,

    color:
      Colors.primary,
  },


  friendPanelDivider: {
    height:
      1,

    backgroundColor:
      'rgba(0, 31, 97, 0.08)',
  },


  friendFutureActions: {
    flexDirection:
      'row' as const,

    gap:
      12,
  },


  friendFutureItem: {
    flex:
      1,

    minHeight:
      76,

    padding:
      12,

    borderRadius:
      9,

    backgroundColor:
      Colors.white,

    gap:
      5,
  },


  friendFutureTitle: {
    fontFamily:
      FontFamily.semiBold,

    fontSize:
      13,

    color:
      Colors.primary,
  },


  friendFutureText: {
    fontFamily:
      FontFamily.regular,

    fontSize:
      11,

    lineHeight:
      16,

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