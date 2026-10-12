
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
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
import { useAuth } from '@/lib/auth/AuthContext';
import { IconBell } from '@/common/components/icon/Icons';
import { TripSwitcher } from '@/features/planner/tool/components/TripSwitcher';
import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';
import type { SidebarMode } from '@/common/components/layout/Sidebar';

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

  const [nickname, setNickname] = useState(user?.nickname ?? 'user');
  const [unreadCount, setUnreadCount] = useState(0);
  const [plannerTitle, setPlannerTitle] = useState('');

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
            setNickname(data.nickname ?? user.nickname ?? 'user');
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
          if (!cancelled) setUnreadCount(count);
        } catch {
          if (!cancelled) setUnreadCount(0);
        }
      };

      void loadUser();
      void loadUnreadCount();

      return () => {
        cancelled = true;
      };
    }, [user]),
  );

  useFocusEffect(
    useCallback(() => {
      if (mode !== 'planner') return;

      let cancelled = false;
      setPlannerTitle('');

      if (!activePlannerId) return;

      const loadPlannerTitle = async () => {
        try {
          const planner = await getPlanner(activePlannerId);
          if (!cancelled) setPlannerTitle(planner.title ?? '');
        } catch (error) {
          console.error('헤더 여행 제목 조회 실패:', error);
          if (!cancelled) setPlannerTitle('');
        }
      };

      void loadPlannerTitle();

      return () => {
        cancelled = true;
      };
    }, [activePlannerId, mode]),
  );

  const handleLogout = async () => {
    await logout();
    setUnreadCount(0);
    router.replace('/');
  };

  const handleNotification = () => {
    router.push('/global/account/notification');
  };

  const handleBrandPress = () => {
    router.push('/global/trips');
  };

  const displayedPlannerTitle =
    plannerTitle || currentPlannerName || '여행 선택';

  return (
    <View
      className="relative z-10 h-full w-full flex-row items-center px-3 tablet:px-7"
      style={{
        shadowColor: '#6A9DD2',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.13,
        shadowRadius: 5,
        elevation: 2,
      }}
    >
      <View className="z-10 shrink-0 flex-row items-center gap-2 tablet:gap-[18px]">
        <Pressable
          onPress={onToggleSidebar}
          className="h-[38px] w-[38px] items-center justify-center rounded-lg"
          accessibilityRole="button"
          accessibilityLabel={sidebarOpen ? '사이드바 닫기' : '사이드바 열기'}
        >
          <Image
            source={require('@/assets/images/nav/icon-menu.png')}
            style={{ width: 31, height: 31 }}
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

      {mode === 'planner' ? (
    
<View className="min-w-0 flex-1 items-center justify-center px-2 tablet:px-4">
  <TripSwitcher title={displayedPlannerTitle} />
</View>
      ) : (
        <View className="min-w-0 flex-1" />
      )}

      <View className="z-10 shrink-0 flex-row items-center gap-3 tablet:gap-[22px]">
        <Pressable
          onPress={handleNotification}
          className="relative h-[34px] w-[34px] items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel={unreadCount > 0 ? `알림 ${unreadCount}개` : '알림'}
        >
          <IconBell size={isMobile ? 23 : 27} color="#253449" />
          {unreadCount > 0 && (
            <View className="absolute right-[1px] top-[1px] h-2 w-2 rounded-full border border-white bg-error" />
          )}
        </Pressable>

        <Pressable
          onPress={() => router.push('/global/account/mypage')}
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
            style={{ width: 28, height: 28 }}
            resizeMode="contain"
          />
        </Pressable>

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
              onPress={() => router.push('/auth/login')}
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
  );
}
