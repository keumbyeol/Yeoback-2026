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

import {
  getMyPage,
} from '@/api/auth';

import {
  getUnreadNotificationCount,
} from '@/api/notification';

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


  const [
    nickname,
    setNickname,
  ] =
    useState(
      user?.nickname ??
      'user',
    );


  // ===========================================================================
  // 안 읽은 알림 개수
  // ===========================================================================

  const [
    unreadCount,
    setUnreadCount,
  ] =
    useState(0);


  /* =========================================================
   * 최신 사용자 닉네임 + 알림 개수 동기화
   * ======================================================= */

  useFocusEffect(
    useCallback(
      () => {

        let cancelled =
          false;


        // -----------------------------------------------------
        // 사용자 정보
        // -----------------------------------------------------

        const loadUser =
          async () => {

            if (
              !user
            ) {

              setNickname(
                'user',
              );

              return;
            }


            try {

              const data =
                await getMyPage();


              if (
                cancelled
              ) {
                return;
              }


              setNickname(
                data.nickname ??
                user.nickname ??
                'user',
              );

            } catch (
              error
            ) {

              console.warn(
                '헤더 사용자 정보 조회 실패:',
                error,
              );


              if (
                !cancelled
              ) {

                setNickname(
                  user.nickname ??
                  'user',
                );
              }
            }
          };


        // -----------------------------------------------------
        // 읽지 않은 알림 개수
        // -----------------------------------------------------

        const loadUnreadCount =
          async () => {

            // 로그인하지 않은 경우
            if (
              !user
            ) {

              setUnreadCount(
                0,
              );

              return;
            }


            try {

              const count =
                await getUnreadNotificationCount();


              if (
                cancelled
              ) {
                return;
              }


              setUnreadCount(
                count,
              );

            } catch (
              error
            ) {

              console.warn(
                '읽지 않은 알림 개수 조회 실패:',
                error,
              );


              if (
                !cancelled
              ) {

                setUnreadCount(
                  0,
                );
              }
            }
          };


        void loadUser();

        void loadUnreadCount();


        return () => {

          cancelled =
            true;
        };
      },
      [
        user,
      ],
    ),
  );


  /* =========================================================
   * Logout
   * ======================================================= */

  const handleLogout =
    async () => {

      await logout();


      setUnreadCount(
        0,
      );


      router.replace(
        '/',
      );
    };


  /* =========================================================
   * Notification
   * ======================================================= */

  const handleNotification =
    () => {

      router.push(
        '/notification',
      );
    };


  return (
    <View
      style={
        styles.root
      }
    >

      {/* =====================================================
          Left
      ===================================================== */}

      <View
        style={
          styles.left
        }
      >

        {/* Sidebar menu */}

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


        {/* Brand */}

        <Pressable
          onPress={() =>
            router.push(
              '/main',
            )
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


      {/* =====================================================
          Right
      ===================================================== */}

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
          accessibilityLabel={
            unreadCount > 0
              ? `알림 ${unreadCount}개`
              : '알림'
          }
        >

          <IconBell
            size={
              27
            }
            color={
              Colors.primary
            }
          />


          {/* 안 읽은 알림이 있을 때만 빨간 점 */}

          {unreadCount > 0 && (

            <View
              style={
                styles.notificationBadge
              }
            />

          )}

        </Pressable>


        {/* User */}

        <Pressable
          onPress={() =>
            router.push(
              '/mypage',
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
            {
              nickname
            }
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
                '/login',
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


      {/* =====================================================
          Bottom line
      ===================================================== */}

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


  // ===========================================================================
  // Notification
  // ===========================================================================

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


  notificationBadge: {
    position:
      'absolute' as const,

    right:
      1,

    top:
      1,

    width:
      8,

    height:
      8,

    borderRadius:
      4,

    backgroundColor:
      '#F06C6C',

    // 흰색 테두리로 종 아이콘과 분리
    borderWidth:
      1.5,

    borderColor:
      '#FFFFFF',
  },


  // ===========================================================================
  // User
  // ===========================================================================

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