import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { getMyPage, type MyPageResponse } from '@/api/auth';
import { createDirectChat } from '@/api/chat';
import type { Friend } from '@/api/friends';
import { ChatRoomModal } from '@/features/chat/components/ChatRoomModal';
import { getMyPlanners, type Planner } from '@/api/planner';
import { AppShell } from '@/common/components/layout/AppShell';
import {
  IconBriefcase,
  IconFileText,
  IconMoreHorizontal,
} from '@/common/components/icon/Icons';
import { FriendModal } from '@/features/global/account/modals/FriendModal';
import AccountManagementModal from '@/features/global/account/modals/AccountManagementModal';
import NewPlanModal from '@/features/planner/creation/modals/NewPlanModal';
import { GuideCard } from '@/features/global/account/components/GuideCard';
import {
  setActivePlannerIdImmediate,
  useActivePlannerId,
} from '@/features/planner/hooks/useActivePlanner';
import { useFriends } from '@/features/global/account/hooks/useFriends';

const TRIP_CARD_W = 300;
const TRIP_CARD_GAP = 16;
const TRIP_CARDS_VISIBLE = 3;

const dot = (iso?: string | null) =>
  iso ? iso.replaceAll('-', '.') : '';

const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getPlannerCoverImage = (planner: Planner) => {
  const data = planner as Planner & {
    coverImageUrl?: string | null;
    coverImage?: string | null;
  };

  return data.coverImageUrl ?? data.coverImage ?? null;
};

function SettingsGearIcon({
  size = 23,
  color = '#253449',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Path
        d="M24 4 H40 L42.2 12 C44.1 12.7 46 13.8 47.6 15 L55.6 12.8 L63 25.5 L57.1 31.2 C57.2 31.8 57.2 32.2 57.1 32.8 L63 38.5 L55.6 51.2 L47.6 49 C46 50.2 44.1 51.3 42.2 52 L40 60 H24 L21.8 52 C19.9 51.3 18 50.2 16.4 49 L8.4 51.2 L1 38.5 L6.9 32.8 C6.8 32.2 6.8 31.8 6.9 31.2 L1 25.5 L8.4 12.8 L16.4 15 C18 13.8 19.9 12.7 21.8 12 Z"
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
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const isMobile = windowWidth < 768;

  const [activePlannerId] = useActivePlannerId();

  const [me, setMe] = useState<MyPageResponse | null>(null);
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);

  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [friendModalOpen, setFriendModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [newPlanModalOpen, setNewPlanModalOpen] = useState(false);
  const [focusFriendInput, setFocusFriendInput] = useState(false);
  const [directChatRoom, setDirectChatRoom] = useState<{ roomId: number; name: string } | null>(null);

  const [tripScrollX, setTripScrollX] = useState(0);
  const [tripViewportWidth, setTripViewportWidth] = useState(0);
  const tripScrollRef = useRef<ScrollView>(null);

  const {
    friends,
    friendCount,
    loading: friendsLoading,
    actionLoading: friendActionLoading,
    error: friendError,
    loadFriends,
    sendRequest,
    removeFriend,
  } = useFriends();

  const openFriendList = () => {
    setFocusFriendInput(false);
    setFriendModalOpen(true);
  };

  const openFriendAdd = () => {
    setFocusFriendInput(true);
    setFriendModalOpen(true);
  };

  const closeFriendModal = () => {
    setFriendModalOpen(false);
    setFocusFriendInput(false);
  };

  const handleStartDirectChat = async (friend: Friend) => {
    // friendId는 친구 관계 ID이며, 상대방 userId가 아닙니다.
    const targetUserId = friend.userId;
    if (typeof targetUserId !== 'number') {
      const message = '친구 API 응답에 상대방 userId가 없습니다. 서버의 Friend 응답 DTO에 userId를 추가해 주세요.';
      throw new Error(message);
    }
    const room = await createDirectChat(targetUserId);
    setFriendModalOpen(false);
    setFocusFriendInput(false);
    setDirectChatRoom({ roomId: room.roomId, name: friend.nickname });
  };

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const load = async () => {
        setLoading(true);

        try {
          const [myPageResult, plannerResult] =
            await Promise.allSettled([
              getMyPage(),
              getMyPlanners(),
            ]);

          if (cancelled) return;

          if (myPageResult.status === 'fulfilled') {
            setMe(myPageResult.value);
          } else {
            console.error(
              '마이페이지 사용자 정보 조회 실패:',
              myPageResult.reason,
            );
          }

          if (plannerResult.status === 'fulfilled') {
            setPlanners(
              Array.isArray(plannerResult.value)
                ? plannerResult.value
                : [],
            );
          } else {
            console.error(
              '내 여행 목록 조회 실패:',
              plannerResult.reason,
            );
            setPlanners([]);
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      void load();

      return () => {
        cancelled = true;
      };
    }, []),
  );

  const todayStr = getTodayString();

  const sortedPlanners = [...planners].sort((a, b) => {
    const aSelected = a.plannerId === activePlannerId;
    const bSelected = b.plannerId === activePlannerId;

    if (aSelected !== bSelected) {
      return aSelected ? -1 : 1;
    }

    return (b.startDate ?? '').localeCompare(a.startDate ?? '');
  });

  const completedCount = planners.filter(
    (planner) =>
      Boolean(planner.endDate) &&
      planner.endDate < todayStr,
  ).length;

  const hasMoreTrips = sortedPlanners.length > TRIP_CARDS_VISIBLE;

  const tripContentWidth =
    sortedPlanners.length * TRIP_CARD_W +
    Math.max(0, sortedPlanners.length - 1) * TRIP_CARD_GAP;

  const maxTripScrollX = Math.max(
    0,
    tripContentWidth - tripViewportWidth,
  );

  const canScrollLeft =
    hasMoreTrips &&
    maxTripScrollX > 1 &&
    tripScrollX > 1;

  const canScrollRight =
    hasMoreTrips &&
    tripViewportWidth > 0 &&
    tripScrollX < maxTripScrollX - 1;

  const openTrip = async (plannerId?: number) => {
    if (plannerId != null) {
      await setActivePlannerIdImmediate(plannerId);
      router.push('/planner/schedule/timeline');
      return;
    }

    setNewPlanModalOpen(true);
  };

  const openTripMenuRoute = async (
    plannerId: number,
    route: '/planner/schedule/timeline' | '/planner/map/map',
  ) => {
    setMenuOpenId(null);
    await setActivePlannerIdImmediate(plannerId);
    router.push(route);
  };

  const scrollTrips = (direction: -1 | 1) => {
    tripScrollRef.current?.scrollTo({
      x: Math.min(
        maxTripScrollX,
        Math.max(
          0,
          tripScrollX + direction * (TRIP_CARD_W + TRIP_CARD_GAP),
        ),
      ),
      animated: true,
    });
  };

  const nickname = me?.nickname?.trim() || 'USER';
  const profileInitial = nickname.charAt(0).toUpperCase();

  return (
    <AppShell
      activeRoute="/global/account/mypage"
      mode="global"
      flexContent
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full gap-7 p-5 tablet:p-8">
          <View className="flex-row items-start justify-between">
            <View className="gap-2">
              <Text className="font-nanum text-[28px] text-text">
                마이 페이지
              </Text>
              <Text className="font-pretendard text-[18px] text-text">
                그동안의 내 기록을 확인해 보세요
              </Text>
            </View>

            <Pressable
              className="mt-px h-[34px] w-[34px] items-center justify-center active:opacity-50"
              onPress={() => router.push('/global/account/settings')}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="설정"
            >
              <SettingsGearIcon />
            </Pressable>
          </View>

          <View
            className={
              isMobile
                ? 'items-start gap-5'
                : 'flex-row items-center gap-8'
            }
          >
            <View className="h-[85px] w-[85px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-[rgba(0,31,97,0.08)] bg-[#EEF2F7]">
              {me?.profileImage ? (
                <Image
                  source={{ uri: me.profileImage }}
                  style={{ width: 85, height: 85 }}
                  resizeMode="cover"
                />
              ) : (
                <Text className="font-pretendard-semibold text-[28px] text-text-muted">
                  {profileInitial}
                </Text>
              )}
            </View>

            <View className="min-w-0 gap-3.5">
              <View className="gap-[3px]">
                <Text className="font-pretendard-semibold text-[20px] text-text">
                  {nickname}
                </Text>

                {me?.email && (
                  <Text className="font-pretendard text-[13px] text-text-muted">
                    {me.email}
                  </Text>
                )}
              </View>

              <View className="flex-row items-center gap-[18px]">
                <View className="h-[42px] w-[68px] items-center justify-center gap-[3px]">
                  <Text className="font-pretendard-bold text-[18px] leading-5 text-text">
                    {planners.length}
                  </Text>
                  <Text className="font-pretendard text-[11px] leading-[14px] text-text">
                    여행 계획
                  </Text>
                </View>

                <View className="h-8 w-px bg-[rgba(0,31,97,0.18)]" />

                <View className="h-[42px] w-[68px] items-center justify-center gap-[3px]">
                  <Text className="font-pretendard-bold text-[18px] leading-5 text-text">
                    {completedCount}
                  </Text>
                  <Text className="font-pretendard text-[11px] leading-[14px] text-text">
                    여행 완료
                  </Text>
                </View>

                <View className="h-8 w-px bg-[rgba(0,31,97,0.18)]" />

                <View className="h-[42px] w-[68px] items-center justify-center gap-[3px]">
                  <Pressable
                    onPress={openFriendList}
                    className="items-center justify-center active:opacity-50"
                    accessibilityRole="button"
                    accessibilityLabel={`친구 ${friendCount}명`}
                  >
                    <Text className="font-pretendard-bold text-[18px] leading-5 text-text">
                      {friendCount}
                    </Text>
                  </Pressable>

                  <View className="flex-row items-center justify-center gap-1">
                    <Pressable
                      onPress={openFriendList}
                      className="active:opacity-50"
                    >
                      <Text className="font-pretendard text-[11px] leading-[14px] text-text">
                        친구
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={openFriendAdd}
                      hitSlop={8}
                      className="items-center justify-center active:opacity-50"
                      accessibilityRole="button"
                      accessibilityLabel="친구 추가"
                    >
                      <Text className="font-pretendard text-[13px] leading-[13px] text-text">
                        +
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => setAccountModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="내 계좌 관리"
            className="flex-row items-center justify-between rounded-xl border border-[#DCE5F0] bg-[#FCFDFE] px-5 py-4 active:bg-[#EFF4FA]"
          >
            <View className="gap-1">
              <Text className="font-pretendard-semibold text-[16px] text-[#173C76]">내 계좌 관리</Text>
              <Text className="font-pretendard text-[12px] text-[#7185A1]">정산받을 계좌 등록 · 대표 계좌 설정</Text>
            </View>
            <Text className="font-pretendard text-[22px] text-[#7185A1]">›</Text>
          </Pressable>

          <View className="h-px w-full bg-[rgba(0,31,97,0.18)]" />

          <View className="gap-[17px]">
            <View className="flex-row items-center gap-[13px]">
              <IconBriefcase size={22} color="#253449" />
              <Text className="font-pretendard-semibold text-[20px] text-text underline">
                내 여행
              </Text>
            </View>

            {loading ? (
              <View className="min-h-[120px] w-full max-w-[330px] justify-center rounded-[10px] bg-surface px-5 shadow-card">
                <Text className="font-pretendard text-[13px] text-text-muted">
                  여행 기록을 불러오는 중이에요.
                </Text>
              </View>
            ) : sortedPlanners.length === 0 ? (
              <Pressable
                className="min-h-[120px] w-full max-w-[330px] flex-row overflow-hidden rounded-[10px] bg-surface shadow-card"
                onPress={() => void openTrip()}
              >
                <View className="w-[113px] shrink-0 items-center justify-center bg-[#EEF2F7]">
                  <Text className="font-pretendard text-[32px] text-text-muted">
                    +
                  </Text>
                </View>

                <View className="min-w-0 flex-1 justify-center gap-2 px-[18px]">
                  <Text className="font-pretendard-semibold text-[18px] text-text">
                    여행을 만들어보세요
                  </Text>
                  <Text className="font-pretendard text-[13px] text-text-muted">
                    새로운 여행 계획을 시작할 수 있어요.
                  </Text>
                </View>
              </Pressable>
            ) : (
              <View className="min-w-0 flex-row items-center gap-1">
                {hasMoreTrips && (
                  <View className="h-7 w-6 shrink-0 items-center justify-center">
                    {canScrollLeft && (
                      <Pressable
                        className="h-7 w-6 items-center justify-center active:opacity-50"
                        onPress={() => scrollTrips(-1)}
                        accessibilityRole="button"
                        accessibilityLabel="이전 여행"
                      >
                        <Text className="font-pretendard-semibold text-[24px] leading-[26px] text-text">
                          ‹
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}

                <ScrollView
                  ref={tripScrollRef}
                  horizontal
                  className="min-w-0 flex-1"
                  showsHorizontalScrollIndicator={false}
                  onLayout={(event) => {
                    setTripViewportWidth(event.nativeEvent.layout.width);
                  }}
                  onScroll={(event) => {
                    setTripScrollX(event.nativeEvent.contentOffset.x);
                  }}
                  scrollEventThrottle={16}
                  contentContainerStyle={{
                    gap: TRIP_CARD_GAP,
                    paddingVertical: 6,
                  }}
                >
                  {sortedPlanners.map((trip) => {
                    const isSelected =
                      trip.plannerId === activePlannerId;
                    const coverImage = getPlannerCoverImage(trip);

                    return (
                      <Pressable
                        key={trip.plannerId}
                        className="h-[120px] flex-row overflow-hidden rounded-[10px] bg-surface shadow-card"
                        style={{ width: TRIP_CARD_W }}
                        onPress={() => void openTrip(trip.plannerId)}
                      >
                        {coverImage ? (
                          <Image
                            source={{ uri: coverImage }}
                            style={{
                              width: 113,
                              height: 120,
                            }}
                            resizeMode="cover"
                          />
                        ) : (
                          <View className="h-[120px] w-[113px] shrink-0 items-center justify-center bg-[#EEF2F7]">
                            <IconBriefcase
                              size={28}
                              color="#8A9AAB"
                            />
                          </View>
                        )}

                        <View className="min-w-0 flex-1 px-[19px] pb-[11px] pt-[15px]">
                          <View className="flex-row items-start justify-between">
                            <Text
                              className="min-w-0 flex-1 font-pretendard-semibold text-[18px] text-text"
                              numberOfLines={1}
                            >
                              {trip.title}
                            </Text>

                            <Pressable
                              className="h-6 w-6 shrink-0 items-center justify-center"
                              onPress={(event) => {
                                event.stopPropagation();
                                setMenuOpenId((current) =>
                                  current === trip.plannerId
                                    ? null
                                    : trip.plannerId,
                                );
                              }}
                              accessibilityRole="button"
                              accessibilityLabel="여행 메뉴"
                            >
                              <IconMoreHorizontal
                                size={20}
                                color="#8A9AAB"
                              />
                            </Pressable>
                          </View>

                          <Text
                            className="mt-1 font-pretendard text-[14px] text-text-muted"
                            numberOfLines={1}
                          >
                            {dot(trip.startDate)}
                            {' - '}
                            {dot(trip.endDate).slice(5)}
                          </Text>

                          {isSelected && (
                            <View className="mt-auto self-end">
                              <View className="h-6 flex-row items-center justify-center gap-[5px] rounded-full bg-primary px-2.5">
                                <View className="h-[5px] w-[5px] rounded-full bg-white" />
                                <Text className="font-pretendard-medium text-[11px] leading-[14px] text-white">
                                  보는 중
                                </Text>
                              </View>
                            </View>
                          )}
                        </View>

                        {menuOpenId === trip.plannerId && (
                          <View className="absolute right-2.5 top-[34px] z-20 h-[66px] w-[84px] overflow-hidden rounded-lg border border-primary-light bg-surface shadow-panel">
                            <Pressable
                              className="flex-1 justify-center px-3 active:bg-surface-muted"
                              onPress={(event) => {
                                event.stopPropagation();
                                void openTripMenuRoute(
                                  trip.plannerId,
                                  '/planner/schedule/timeline',
                                );
                              }}
                            >
                              <Text className="font-pretendard text-[13px] text-text">
                                일정 보기
                              </Text>
                            </Pressable>

                            <Pressable
                              className="flex-1 justify-center px-3 active:bg-surface-muted"
                              onPress={(event) => {
                                event.stopPropagation();
                                void openTripMenuRoute(
                                  trip.plannerId,
                                  '/planner/map/map',
                                );
                              }}
                            >
                              <Text className="font-pretendard text-[13px] text-text">
                                지도 보기
                              </Text>
                            </Pressable>
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {hasMoreTrips && (
                  <View className="h-7 w-6 shrink-0 items-center justify-center">
                    {canScrollRight && (
                      <Pressable
                        className="h-7 w-6 items-center justify-center active:opacity-50"
                        onPress={() => scrollTrips(1)}
                        accessibilityRole="button"
                        accessibilityLabel="다음 여행"
                      >
                        <Text className="font-pretendard-semibold text-[24px] leading-[26px] text-text">
                          ›
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
            )}
          </View>

          <View className="gap-[17px]">
            <View className="flex-row items-center gap-[13px]">
              <IconFileText size={22} color="#253449" />
              <Text className="font-pretendard-semibold text-[20px] text-text underline">
                여행 가이드북
              </Text>
            </View>

            <View className="flex-row flex-wrap items-start gap-8">
              <GuideCard
                image={require('../../../../../assets/images/mypage/guide-bus.jpeg')}
                label="버스·기차 이용 수칙"
                style={{
                  width: 169,
                  height: 207,
                }}
              />

              <GuideCard
                image={require('../../../../../assets/images/mypage/guide-checklist.png')}
                label="여행 체크리스트"
                style={{
                  width: 183,
                  height: 216,
                }}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <NewPlanModal
        visible={newPlanModalOpen}
        onClose={() => setNewPlanModalOpen(false)}
      />

      <AccountManagementModal
        visible={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
      />

      <FriendModal
        visible={friendModalOpen}
        focusInput={focusFriendInput}
        friends={friends}
        loading={friendsLoading}
        actionLoading={friendActionLoading}
        error={friendError}
        onClose={closeFriendModal}
        onSendRequest={sendRequest}
        onRemoveFriend={removeFriend}
        onRefresh={loadFriends}
        onStartChat={handleStartDirectChat}
      />

      <ChatRoomModal
        visible={directChatRoom !== null}
        onClose={() => setDirectChatRoom(null)}
        roomId={directChatRoom?.roomId ?? null}
        roomName={directChatRoom?.name ?? '1:1 채팅'}
        currentUserEmail={me?.email}
      />
    </AppShell>
  );
}
