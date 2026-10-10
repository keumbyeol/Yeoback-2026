import {
  useFocusEffect,
  useRouter,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';

import { getMyPage } from '@/api/auth';
import { getUnreadNotificationCount } from '@/api/notification';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import { useAuth } from '@/lib/auth/AuthContext';
import { IconBell } from '@/common/components/icon/Icons';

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
  onPressPlannerSwitcher,
}: Props) {
  const router = useRouter();

  const { user, logout } = useAuth();

  const [nickname, setNickname] = useState(
    user?.nickname ?? 'user',
  );

  const [unreadCount, setUnreadCount] = useState(0);

  /* =========================================================
   * 사용자 정보 및 알림 동기화
   * ======================================================= */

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

          if (cancelled) return;

          setNickname(
            data.nickname ??
              user.nickname ??
              'user',
          );
        } catch (error) {
          console.warn(
            '헤더 사용자 정보 조회 실패:',
            error,
          );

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
          const count =
            await getUnreadNotificationCount();

          if (cancelled) return;

          setUnreadCount(count);
        } catch (error) {
          console.warn(
            '읽지 않은 알림 개수 조회 실패:',
            error,
          );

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

  /* =========================================================
   * Actions
   * ======================================================= */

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

  /* =========================================================
   * Render
   * ======================================================= */

  return (
    <View style={styles.root}>
      {/* Left */}

      <View style={styles.left}>
        <Pressable
          onPress={onToggleSidebar}
          style={styles.menuButton}
          accessibilityRole="button"
          accessibilityLabel={
            sidebarOpen
              ? '사이드바 닫기'
              : '사이드바 열기'
          }
        >
          <Image
            source={require('@/assets/images/nav/icon-menu.png')}
            style={styles.menuIcon}
            resizeMode="contain"
          />
        </Pressable>

        <Pressable
          onPress={handleBrandPress}
          style={styles.brand}
          accessibilityRole="button"
          accessibilityLabel="전체 여행 리스트로 이동"
        >
          <Image
            source={require('@/assets/images/start/app-icon.png')}
            style={styles.brandIcon}
            resizeMode="contain"
          />

          <Text style={styles.brandText}>
            여백
          </Text>
        </Pressable>
      </View>

      {/* Planner switcher */}

      {mode === 'planner' && (
        <View style={styles.plannerArea}>
          <Pressable
            onPress={onPressPlannerSwitcher}
            disabled={!onPressPlannerSwitcher}
            style={styles.plannerButton}
            accessibilityRole="button"
            accessibilityLabel="현재 여행 선택"
            accessibilityState={{
              disabled: !onPressPlannerSwitcher,
            }}
          >
            <Text
              style={styles.plannerName}
              numberOfLines={1}
            >
              {currentPlannerName ?? '여행 선택'}
            </Text>

            <Text style={styles.plannerArrow}>
              ▼
            </Text>
          </Pressable>
        </View>
      )}

      {/* Right */}

      <View style={styles.right}>
        <Pressable
          onPress={handleNotification}
          style={styles.notificationButton}
          accessibilityRole="button"
          accessibilityLabel={
            unreadCount > 0
              ? `알림 ${unreadCount}개`
              : '알림'
          }
        >
          <IconBell
            size={27}
            color={Colors.primary}
          />

          {unreadCount > 0 && (
            <View style={styles.notificationBadge} />
          )}
        </Pressable>

        <Pressable
          onPress={() =>
            router.push('/global/account/mypage')
          }
          style={styles.userInfo}
          accessibilityRole="button"
          accessibilityLabel="마이페이지"
        >
          <Text style={styles.userName}>
            {nickname}
          </Text>

          <Image
            source={require('@/assets/images/nav/nav-mypage.png')}
            style={styles.userIcon}
            resizeMode="contain"
          />
        </Pressable>

        {user ? (
          <Pressable
            onPress={handleLogout}
            style={styles.authButton}
          >
            <Text style={styles.authLink}>
              로그아웃
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() =>
              router.push('/auth/login')
            }
            style={styles.authButton}
          >
            <Text style={styles.authLink}>
              로그인
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.bottomLine} />
    </View>
  );
}

/* =========================================================
 * Styles
 * ======================================================= */

const styles = {
  root: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: 28,
  },

  left: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 18,
    zIndex: 1,
  },

  menuButton: {
    width: 38,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: 8,
  },

  menuIcon: {
    width: 31,
    height: 31,
  },

  brand: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 5,
  },

  brandIcon: {
    width: 53,
    height: 48,
  },

  brandText: {
    fontFamily: FontFamily.logo,
    fontSize: 29,
    color: Colors.primary,
  },

  plannerArea: {
    position: 'absolute' as const,
    left: 250,
    right: 350,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },

  plannerButton: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 10,
    paddingHorizontal: 18,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    backgroundColor: 'rgba(255,255,255,0.75)',
    maxWidth: '100%' as const,
  },

  plannerName: {
    fontFamily: FontFamily.medium,
    fontSize: 19,
    color: Colors.primary,
    flexShrink: 1,
  },

  plannerArrow: {
    fontSize: 11,
    color: Colors.primary,
  },

  right: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 22,
    zIndex: 1,
  },

  notificationButton: {
    width: 34,
    height: 34,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    position: 'relative' as const,
  },

  notificationBadge: {
    position: 'absolute' as const,
    right: 1,
    top: 1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F06C6C',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },

  userInfo: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 9,
  },

  userName: {
    fontFamily: FontFamily.light,
    fontSize: 18,
    color: Colors.primary,
  },

  userIcon: {
    width: 28,
    height: 28,
  },

  authButton: {
    minHeight: 34,
    justifyContent: 'center' as const,
  },

  authLink: {
    fontFamily: FontFamily.light,
    fontSize: 18,
    color: Colors.primary,
  },

  bottomLine: {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    bottom: 0,
    height: 0.5,
    backgroundColor: Colors.primaryMuted,
  },
};