import { useRouter } from 'expo-router';

import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  useAuth,
} from '@/lib/auth/AuthContext';

import {
  IconBell,
} from '@/components/common/Icons';

type Props = {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
};

export function Header({
  onToggleSidebar,
  sidebarOpen = true,
}: Props) {
  const router =
    useRouter();

  const {
    user,
    logout,
  } =
    useAuth();

  const handleLogout =
    async () => {
      await logout();

      router.replace('/');
    };

  const handleNotification =
    () => {
      router.push(
        '/notifications' as never,
      );
    };

  return (
    <View
      style={
        styles.root
      }
    >
      {/* Left */}

      <View
        style={
          styles.left
        }
      >
        <Pressable
          onPress={
            onToggleSidebar
          }
          style={
            styles.menuButton
          }
          accessibilityRole="button"
          accessibilityLabel={
            sidebarOpen
              ? '사이드바 닫기'
              : '사이드바 열기'
          }
        >
          <Image
            source={require(
              '../../../assets/images/nav/icon-menu.png'
            )}
            style={
              styles.menuIcon
            }
            resizeMode="contain"
          />
        </Pressable>

        <Pressable
          onPress={() =>
            router.push('/main')
          }
          style={
            styles.brand
          }
        >
          <Image
            source={require(
              '../../../assets/images/start/app-icon.png'
            )}
            style={
              styles.brandIcon
            }
            resizeMode="contain"
          />

          <Text
            style={
              styles.brandText
            }
          >
            여백
          </Text>
        </Pressable>
      </View>

      {/* Right */}

      <View
        style={
          styles.right
        }
      >
        {/* Notification */}

        <Pressable
          onPress={
            handleNotification
          }
          style={
            styles.notificationButton
          }
          accessibilityRole="button"
          accessibilityLabel="알림"
        >
          <IconBell
            size={27}
            color={
              Colors.primary
            }
          />

          {/*
          추후 안 읽은 알림 있을 때 사용

          <View
            style={
              styles.notificationBadge
            }
          />
          */}
        </Pressable>

        {/* User */}

        <Pressable
          onPress={() =>
            router.push(
              '/mypage'
            )
          }
          style={
            styles.userInfo
          }
        >
          <Text
            style={
              styles.userName
            }
          >
            {user?.nickname ??
              'user'}
          </Text>

          <Image
            source={require(
              '../../../assets/images/nav/nav-mypage.png'
            )}
            style={
              styles.userIcon
            }
            resizeMode="contain"
          />
        </Pressable>

        {/* Login / Logout */}

        {user ? (
          <Pressable
            onPress={
              handleLogout
            }
            style={
              styles.authButton
            }
          >
            <Text
              style={
                styles.authLink
              }
            >
              로그아웃
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() =>
              router.push(
                '/login'
              )
            }
            style={
              styles.authButton
            }
          >
            <Text
              style={
                styles.authLink
              }
            >
              로그인
            </Text>
          </Pressable>
        )}
      </View>

      {/* Bottom line */}

      <View
        style={
          styles.bottomLine
        }
      />
    </View>
  );
}

const styles = {
  root: {
    flex:
      1,

    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    justifyContent:
      'space-between' as const,

    paddingHorizontal:
      28,
  },

  left: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      18,
  },

  menuButton: {
    width:
      38,

    height:
      38,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    borderRadius:
      8,
  },

  menuIcon: {
    width:
      31,

    height:
      31,
  },

  brand: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      5,
  },

  brandIcon: {
    width:
      53,

    height:
      48,
  },

  brandText: {
    fontFamily:
      FontFamily.logo,

    fontSize:
      29,

    color:
      Colors.primary,
  },

  right: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      22,
  },

  notificationButton: {
    width:
      34,

    height:
      34,

    alignItems:
      'center' as const,

    justifyContent:
      'center' as const,

    position:
      'relative' as const,
  },

  /*
  notificationBadge: {
    position: 'absolute' as const,

    right: 2,
    top: 1,

    width: 7,
    height: 7,

    borderRadius: 4,

    backgroundColor: '#F06C6C',
  },
  */

  userInfo: {
    flexDirection:
      'row' as const,

    alignItems:
      'center' as const,

    gap:
      9,
  },

  userName: {
    fontFamily:
      FontFamily.light,

    fontSize:
      18,

    color:
      Colors.primary,
  },

  userIcon: {
    width:
      28,

    height:
      28,
  },

  authButton: {
    minHeight:
      34,

    justifyContent:
      'center' as const,
  },

  authLink: {
    fontFamily:
      FontFamily.light,

    fontSize:
      18,

    color:
      Colors.primary,
  },

  bottomLine: {
    position:
      'absolute' as const,

    left:
      0,

    right:
      0,

    bottom:
      0,

    height:
      0.5,

    backgroundColor:
      Colors.primaryMuted,
  },
};