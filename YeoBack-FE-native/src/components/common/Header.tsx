import { useRouter } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  frameWidth: number;
};

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export function Header({ frameWidth }: Props) {
  const router = useRouter();

  return (
    <View style={[abs(0, 0, frameWidth, 96), { pointerEvents: 'box-none' }]}>
      <Pressable onPress={() => router.push('/main')} style={abs(44, 25, 47, 47)}>
        <Image
          source={require('../../../assets/images/nav/icon-menu.png')}
          style={{ width: '100%', height: '100%' }}
          resizeMode="contain"
        />
      </Pressable>

      <Pressable onPress={() => router.push('/main')} style={abs(109, 15, 70, 65)}>
        <Image
          source={require('../../../assets/images/start/app-icon.png')}
          style={{ width: '100%', height: '100%' }}
          resizeMode="contain"
        />
      </Pressable>
      <Pressable onPress={() => router.push('/main')} style={abs(179, 29, 54, 39)}>
        <Text style={{ fontFamily: FontFamily.logo, fontSize: 35, color: Colors.primary }}>여백</Text>
      </Pressable>

      <Pressable onPress={() => router.push('/mypage')} style={abs(1412, 39, 84, 32)}>
        <Text style={{ fontFamily: FontFamily.light, fontSize: 20, color: Colors.primary }}>user</Text>
        <Image
          source={require('../../../assets/images/nav/nav-mypage.png')}
          style={[abs(52, 0, 32, 32)]}
          resizeMode="contain"
        />
      </Pressable>

      <Pressable onPress={() => router.push('/')} style={abs(frameWidth - 124, 43, 76, 24)}>
        <Text style={{ fontFamily: FontFamily.light, fontSize: 20, color: Colors.primary }}>로그아웃</Text>
      </Pressable>

      <View style={[abs(0, 95.5, frameWidth, 1), { backgroundColor: Colors.primaryMuted }]} />
    </View>
  );
}
