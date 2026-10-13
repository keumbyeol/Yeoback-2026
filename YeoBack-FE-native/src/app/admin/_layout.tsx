
import {
  Redirect,
  Slot,
  usePathname,
  useRouter,
} from 'expo-router';

import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import {
  LayoutDashboard,
  Users,
  MapPin,
  Trophy,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react-native';

import { getMyPage } from '@/api/auth';
import { useAuth } from '@/lib/auth/AuthContext';

type AdminPath =
  | '/admin'
  | '/admin/users'
  | '/admin/places'
  | '/admin/challenges';

type AdminMenu = {
  label: string;
  path: AdminPath;
  icon: typeof LayoutDashboard;
};

const MENUS: AdminMenu[] = [
  {
    label: '대시보드',
    path: '/admin',
    icon: LayoutDashboard,
  },
  {
    label: '회원 관리',
    path: '/admin/users',
    icon: Users,
  },
  {
    label: '여행지 관리',
    path: '/admin/places',
    icon: MapPin,
  },
  {
    label: '챌린지 관리',
    path: '/admin/challenges',
    icon: Trophy,
  },
];

export default function AdminLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const { logout } = useAuth();

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isDesktop = width >= 768;

  useEffect(() => {
    let active = true;

    const checkAdmin = async () => {
      try {
        const user = await getMyPage();

        if (!active) return;

        setAuthorized(user.role === 'ADMIN');
        setNickname(user.nickname);
        setEmail(user.email);
      } catch {
        if (!active) return;

        setAuthorized(false);
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    };

    void checkAdmin();

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      router.replace('/auth/login');
    } catch (error) {
      console.error('관리자 로그아웃 실패:', error);
    } finally {
      setLoggingOut(false);
    }
  };

  const navigate = (path: AdminPath) => {
    setMenuOpen(false);

    if (pathname === path) return;

    switch (path) {
      case '/admin':
        router.push('/admin');
        break;

      case '/admin/users':
        router.push('/admin/users' as '/admin');
        break;

      case '/admin/places':
        router.push('/admin/places' as '/admin');
        break;

      case '/admin/challenges':
        router.push('/admin/challenges' as '/admin');
        break;
    }
  };

  const selectedMenu =
    MENUS.find((item) => item.path === pathname) ??
    MENUS[0];

  const renderSidebar = () => (
    <View
      className="h-full border-r border-admin-border bg-admin-sidebar"
      style={{
        width: isDesktop ? 248 : 240,
      }}
    >
      <View className="border-b border-admin-border px-6 pb-7 pt-8">
        <View className="flex-row items-center">
          <Text className="font-nanum text-[34px] text-admin-text">
            여백
          </Text>

          <View className="ml-3 rounded-md bg-admin-primaryMuted px-2 py-1">
            <Text className="font-pretendard-semibold text-[10px] text-admin-primary">
              ADMIN
            </Text>
          </View>
        </View>

        <Text className="mt-1 font-pretendard text-[11px] tracking-[1.5px] text-admin-muted">
          ADMINISTRATION
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 26,
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mb-4 px-3 font-pretendard-medium text-[11px] text-admin-muted">
          MANAGEMENT
        </Text>

        {MENUS.map((item) => {
          const Icon = item.icon;
          const selected = pathname === item.path;

          return (
            <Pressable
              key={item.path}
              onPress={() => navigate(item.path)}
              className="mb-1 flex-row items-center rounded-lg px-4 py-3.5"
              style={{
                backgroundColor: selected
                  ? '#203B5C'
                  : 'transparent',
                borderWidth: 1,
                borderColor: selected
                  ? '#405672'
                  : 'transparent',
              }}
            >
              <Icon
                size={18}
                color={selected ? '#79AFFF' : '#91A2BB'}
                strokeWidth={1.8}
              />

              <Text
                className={`ml-3 flex-1 font-pretendard-medium text-[14px] ${
                  selected
                    ? 'text-admin-primary'
                    : 'text-admin-secondary'
                }`}
              >
                {item.label}
              </Text>

              {selected ? (
                <ChevronRight
                  size={15}
                  color="#79AFFF"
                  strokeWidth={1.8}
                />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="border-t border-admin-border px-4 pb-6 pt-5">
        <View className="mb-4 flex-row items-center px-2">
          <View className="h-10 w-10 items-center justify-center rounded-full border border-admin-borderStrong bg-admin-elevated">
            <ShieldCheck
              size={19}
              color="#79AFFF"
              strokeWidth={1.7}
            />
          </View>

          <View className="ml-3 flex-1">
            <Text
              className="font-pretendard-semibold text-[13px] text-admin-text"
              numberOfLines={1}
            >
              {nickname || '관리자'}
            </Text>

            <Text
              className="mt-1 font-pretendard text-[11px] text-admin-muted"
              numberOfLines={1}
            >
              {email || '관리자 계정'}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => void handleLogout()}
          disabled={loggingOut}
          className="flex-row items-center rounded-lg px-3 py-3"
          style={({ pressed }) => ({
            backgroundColor: pressed
              ? '#20324B'
              : 'transparent',
            opacity: loggingOut ? 0.5 : 1,
          })}
        >
          <LogOut
            size={17}
            color="#91A2BB"
            strokeWidth={1.8}
          />

          <Text className="ml-3 font-pretendard-medium text-[13px] text-admin-muted">
            {loggingOut ? '로그아웃 중...' : '로그아웃'}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  if (checking) {
    return (
      <View className="flex-1 items-center justify-center bg-admin-background">
        <ActivityIndicator
          size="large"
          color="#79AFFF"
        />

        <Text className="mt-4 font-pretendard text-[13px] text-admin-muted">
          관리자 권한을 확인하고 있습니다.
        </Text>
      </View>
    );
  }

  if (!authorized) {
    return <Redirect href="/auth/login" />;
  }

  return (
    <View className="flex-1 bg-admin-background">
      {isDesktop ? (
        <View className="flex-1 flex-row">
          {renderSidebar()}

          <View className="flex-1">
            <View className="h-admin-header flex-row items-center justify-between border-b border-admin-border bg-admin-background px-8">
              <View>
                <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                  {selectedMenu.label}
                </Text>

                <Text className="mt-1 font-pretendard text-[11px] text-admin-muted">
                  여백 서비스 관리
                </Text>
              </View>

              <View className="flex-row items-center rounded-lg border border-admin-border bg-admin-surface px-3 py-2">
                <ShieldCheck
                  size={15}
                  color="#79AFFF"
                />

                <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-secondary">
                  {nickname || '관리자'}
                </Text>
              </View>
            </View>

            <View className="flex-1">
              <Slot />
            </View>
          </View>
        </View>
      ) : (
        <View className="flex-1">
          <View className="h-admin-header flex-row items-center justify-between border-b border-admin-border bg-admin-sidebar px-5">
            <View className="flex-row items-center">
              <Text className="font-nanum text-[27px] text-admin-text">
                여백
              </Text>

              <View className="ml-2 rounded-md bg-admin-primaryMuted px-2 py-1">
                <Text className="font-pretendard-semibold text-[10px] text-admin-primary">
                  ADMIN
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => setMenuOpen(!menuOpen)}
              accessibilityRole="button"
              accessibilityLabel="관리 메뉴"
              className="h-10 w-10 items-center justify-center"
            >
              {menuOpen ? (
                <X
                  size={23}
                  color="#F1F5FB"
                />
              ) : (
                <Menu
                  size={23}
                  color="#F1F5FB"
                />
              )}
            </Pressable>
          </View>

          <View className="flex-1">
            <Slot />
          </View>

          {menuOpen ? (
            <View
              className="absolute bottom-0 left-0 right-0 z-20 flex-row"
              style={{
                top: 68,
              }}
            >
              {renderSidebar()}

              <Pressable
                className="flex-1 bg-black/60"
                onPress={() => setMenuOpen(false)}
              />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}
