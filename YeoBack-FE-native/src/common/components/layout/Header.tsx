import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import {
  Image,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { getMyPage } from '@/api/auth';
import { getPlanner } from '@/api/planner';
import { getUnreadNotificationCount } from '@/api/notification';
import { getChatUnreadCount } from '@/api/chat';

import { useAuth } from '@/lib/auth/AuthContext';

import { IconBell } from '@/common/components/icon/Icons';

import { TripSwitcher } from '@/features/planner/tool/components/TripSwitcher';

import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';

import type { SidebarMode } from '@/common/components/layout/Sidebar';

import { ChatRoomListModal } from '@/features/chat/components/ChatRoomListModal';

type Props = {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
  mode?: SidebarMode;
  currentPlannerName?: string;
  onPressPlannerSwitcher?: () => void;
};

export function Header({
  onToggleSidebar,
  sidebarOpen = true,
  mode = 'global',
  currentPlannerName,
}: Props) {
  const router = useRouter();

  const { width } = useWindowDimensions();

  const isMobile = width < 768;

  const { user, logout } = useAuth();

  const [activePlannerId] = useActivePlannerId();

  const [nickname, setNickname] = useState(
    user?.nickname ?? 'user'
  );

  // 기존 일반 알림 개수
  const [unreadCount, setUnreadCount] = useState(0);

  // 채팅 전용 안 읽은 메시지 개수
  const [chatUnreadCount, setChatUnreadCount] = useState(0);

  const [plannerTitle, setPlannerTitle] = useState('');

  const [chatListVisible, setChatListVisible] = useState(false);

  // =====================================================
  // 사용자 정보 및 기존 알림 조회
  // =====================================================

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const loadUser = async () => {
        if (!user) {
          setNickname('user');
          return;
        }

        try {
          const data = await getMyPage();

          if (!cancelled) {
            setNickname(
              data.nickname ?? user.nickname ?? 'user'
            );
          }
        } catch {
          if (!cancelled) {
            setNickname(user.nickname ?? 'user');
          }
        }
      };

      const loadUnreadCount = async () => {
        if (!user) {
          setUnreadCount(0);
          return;
        }

        try {
          const count = await getUnreadNotificationCount();

          if (!cancelled) {
            setUnreadCount(count);
          }
        } catch {
          if (!cancelled) {
            setUnreadCount(0);
          }
        }
      };

      void loadUser();
      void loadUnreadCount();

      return () => {
        cancelled = true;
      };
    }, [user]),
  );

  // =====================================================
  // 채팅 안 읽은 메시지 개수 조회
  // =====================================================

  const refreshChatUnreadCount = useCallback(async () => {
    if (!user) {
      setChatUnreadCount(0);
      return;
    }

    try {
      const count = await getChatUnreadCount();

      setChatUnreadCount(
        Number.isFinite(count) ? Math.max(0, count) : 0
      );
    } catch (error) {
      console.error(
        '[Header] 채팅 안 읽은 메시지 수 조회 실패:',
        error
      );
    }
  }, [user]);

  // 화면 진입 및 5초 간격으로 갱신
  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setChatUnreadCount(0);
        return;
      }

      void refreshChatUnreadCount();

      const timer = setInterval(() => {
        void refreshChatUnreadCount();
      }, 5000);

      return () => {
        clearInterval(timer);
      };
    }, [user, refreshChatUnreadCount]),
  );

  // =====================================================
  // 플래너 제목 조회
  // =====================================================

  useFocusEffect(
    useCallback(() => {
      if (mode !== 'planner') return;

      let cancelled = false;

      setPlannerTitle('');

      if (!activePlannerId) return;

      const loadPlannerTitle = async () => {
        try {
          const planner = await getPlanner(activePlannerId);

          if (!cancelled) {
            setPlannerTitle(planner.title ?? '');
          }
        } catch (error) {
          console.error(
            '헤더 여행 제목 조회 실패:',
            error
          );

          if (!cancelled) {
            setPlannerTitle('');
          }
        }
      };

      void loadPlannerTitle();

      return () => {
        cancelled = true;
      };
    }, [activePlannerId, mode]),
  );

  // =====================================================
  // 이벤트
  // =====================================================

  const handleLogout = async () => {
    setChatListVisible(false);

    await logout();

    setUnreadCount(0);
    setChatUnreadCount(0);

    router.replace('/');
  };

  const handleNotification = () => {
    router.push('/global/account/notification');
  };

  const handleBrandPress = () => {
    router.push('/global/trips');
  };

  const handleOpenChatList = () => {
    void refreshChatUnreadCount();
    setChatListVisible(true);
  };

  const handleCloseChatList = () => {
    setChatListVisible(false);
    void refreshChatUnreadCount();
  };

  const displayedPlannerTitle =
    plannerTitle || currentPlannerName || '여행 선택';

  // 100개 이상은 99+ 표시
  const chatBadgeText =
    chatUnreadCount >= 100
      ? '99+'
      : String(chatUnreadCount);

  return (
    <>
      <View
        className="relative z-10 h-full w-full flex-row items-center px-3 tablet:px-7"
        style={{
          shadowColor: '#6A9DD2',
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.13,
          shadowRadius: 5,
          elevation: 2,
        }}
      >
        {/* =====================================================
            메뉴 / 로고
        ===================================================== */}

        <View className="z-10 shrink-0 flex-row items-center gap-2 tablet:gap-[18px]">
          <Pressable
            onPress={onToggleSidebar}
            className="h-[38px] w-[38px] items-center justify-center rounded-lg"
            accessibilityRole="button"
            accessibilityLabel={
              sidebarOpen
                ? '사이드바 닫기'
                : '사이드바 열기'
            }
          >
            <Image
              source={require('@/assets/images/nav/icon-menu.png')}
              style={{
                width: 31,
                height: 31,
              }}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            onPress={handleBrandPress}
            className="flex-row items-center gap-[5px]"
            accessibilityRole="button"
            accessibilityLabel="전체 여행 리스트로 이동"
          >
            <Image
              source={require('@/assets/images/start/app-icon.png')}
              style={{
                width: isMobile ? 44 : 53,
                height: isMobile ? 40 : 48,
              }}
              resizeMode="contain"
            />

            <Text className="font-nanum text-[26px] text-text tablet:text-[29px]">
              여백
            </Text>
          </Pressable>
        </View>

        {/* =====================================================
            플래너 선택
        ===================================================== */}

        {mode === 'planner' ? (
          <View className="min-w-0 flex-1 items-center justify-center px-2 tablet:px-4">
            <TripSwitcher title={displayedPlannerTitle} />
          </View>
        ) : (
          <View className="min-w-0 flex-1" />
        )}

        {/* =====================================================
            오른쪽 아이콘 영역
        ===================================================== */}

        <View className="z-10 shrink-0 flex-row items-center gap-3 tablet:gap-[22px]">
          {/* 채팅 아이콘 + 안 읽은 메시지 배지 */}

          {user && (
            <Pressable
              onPress={handleOpenChatList}
              className="relative h-[34px] w-[34px] items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel={
                chatUnreadCount > 0
                  ? `안 읽은 채팅 메시지 ${chatUnreadCount}개`
                  : '채팅 목록 열기'
              }
            >
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={isMobile ? 23 : 27}
                color="#253449"
              />

              {chatUnreadCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: -10,
                    minWidth: chatUnreadCount >= 100 ? 30 : 20,
                    height: 20,
                    paddingHorizontal: 4,
                    borderRadius: 10,
                    backgroundColor: '#EF4444',
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: 10,
                      fontWeight: '700',
                      lineHeight: 13,
                    }}
                  >
                    {chatBadgeText}
                  </Text>
                </View>
              )}
            </Pressable>
          )}

          {/* 기존 일반 알림 아이콘 */}

          <Pressable
            onPress={handleNotification}
            className="relative h-[34px] w-[34px] items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={
              unreadCount > 0
                ? `알림 ${unreadCount}개`
                : '알림'
            }
          >
            <IconBell
              size={isMobile ? 23 : 27}
              color="#253449"
            />

            {unreadCount > 0 && (
              <View className="absolute right-[1px] top-[1px] h-2 w-2 rounded-full border border-white bg-error" />
            )}
          </Pressable>

          {/* 마이페이지 */}

          <Pressable
            onPress={() =>
              router.push('/global/account/mypage')
            }
            className="flex-row items-center gap-[9px]"
            accessibilityRole="button"
            accessibilityLabel="마이페이지"
          >
            {!isMobile && (
              <Text
                className="font-pretendard-light text-[18px] text-text"
                numberOfLines={1}
              >
                {nickname}
              </Text>
            )}

            <Image
              source={require('@/assets/images/nav/nav-mypage.png')}
              style={{
                width: 28,
                height: 28,
              }}
              resizeMode="contain"
            />
          </Pressable>

          {/* 로그아웃 / 로그인 */}

          {!isMobile &&
            (user ? (
              <Pressable
                onPress={handleLogout}
                className="min-h-[34px] justify-center"
                accessibilityRole="button"
                accessibilityLabel="로그아웃"
              >
                <Text className="font-pretendard-light text-[18px] text-text">
                  로그아웃
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() =>
                  router.push('/auth/login')
                }
                className="min-h-[34px] justify-center"
                accessibilityRole="button"
                accessibilityLabel="로그인"
              >
                <Text className="font-pretendard-light text-[18px] text-text">
                  로그인
                </Text>
              </Pressable>
            ))}
        </View>
      </View>

      {/* =====================================================
          채팅 목록 모달
      ===================================================== */}

      <ChatRoomListModal
        visible={chatListVisible && !!user}
        onClose={handleCloseChatList}
        onUnreadChange={refreshChatUnreadCount}
      />
    </>
  );
}