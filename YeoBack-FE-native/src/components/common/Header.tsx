import { useRouter } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';

/** 전체 폭을 꽉 채우는 flex 헤더. 예전엔 1655px 고정 캔버스에 좌표를 박아뒀는데(그래서
 * 로그아웃 버튼만 frameWidth 기준 상대 위치였고 나머지는 진짜 고정값이라 창 크기가 달라지면
 * 로고랑 유저 정보 사이 간격이 늘어나기만 하고 안 맞는 문제가 있었음), 왼쪽 그룹/오른쪽 그룹
 * 두 덩이로 나눠서 양끝 정렬(justify-content: space-between)로 바꿈. */
export function Header() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <View style={styles.root}>
      <View style={styles.left}>
        <Pressable onPress={() => router.push('/main')} style={styles.menuButton}>
          <Image
            source={require('../../../assets/images/nav/icon-menu.png')}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
        </Pressable>

        <Pressable onPress={() => router.push('/main')} style={styles.brand}>
          <Image
            source={require('../../../assets/images/start/app-icon.png')}
            style={styles.brandIcon}
            resizeMode="contain"
          />
          <Text style={styles.brandText}>여백</Text>
        </Pressable>
      </View>

      <View style={styles.right}>
        <Pressable onPress={() => router.push('/mypage')} style={styles.userInfo}>
          <Text style={styles.userName}>{user?.nickname ?? 'user'}</Text>
          <Image
            source={require('../../../assets/images/nav/nav-mypage.png')}
            style={styles.userIcon}
            resizeMode="contain"
          />
        </Pressable>

        {user ? (
          <Pressable onPress={handleLogout}>
            <Text style={styles.authLink}>로그아웃</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push('/login')}>
            <Text style={styles.authLink}>로그인</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.bottomLine} />
    </View>
  );
}

const styles = {
  root: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: 32,
  },
  left: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 20,
  },
  menuButton: {
    width: 47,
    height: 47,
  },
  brand: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  brandIcon: {
    width: 70,
    height: 65,
  },
  brandText: {
    fontFamily: FontFamily.logo,
    fontSize: 35,
    color: Colors.primary,
  },
  right: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 28,
  },
  userInfo: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
  },
  userName: {
    fontFamily: FontFamily.light,
    fontSize: 20,
    color: Colors.primary,
  },
  userIcon: {
    width: 32,
    height: 32,
  },
  authLink: {
    fontFamily: FontFamily.light,
    fontSize: 20,
    color: Colors.primary,
  },
  bottomLine: {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: Colors.primaryMuted,
  },
};
