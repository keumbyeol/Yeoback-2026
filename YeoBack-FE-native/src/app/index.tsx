import { useRouter } from 'expo-router';
import { Image, Text, View } from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function StartScreen() {
  const router = useRouter();

  return (
    <ScreenCanvas width={1655} height={1050}>
      <Image
        source={require('../../assets/images/start/app-icon.png')}
        style={abs(70, 52, 70, 65)}
        resizeMode="contain"
      />

      <Text style={[abs(557, 345, 90, 34), styles.yeoback]}>yeoback</Text>
      <Text style={[abs(555, 376, 260, 100), styles.wordmark]}>여백</Text>
      <Text style={[abs(557, 467, 299, 49), styles.tagline]}>여행의 빈 공간을 채우는 기록</Text>

      <View style={[abs(654, 358, 100, 1), { backgroundColor: Colors.primaryMuted }]} />
      <View style={[abs(421, 745, 925, 1), { backgroundColor: Colors.primaryMuted }]} />

      <Image
        source={require('../../assets/images/start/card-shadow-3.png')}
        style={abs(1014.65, 345, 186.82, 249.41)}
        resizeMode="contain"
      />
      <Image
        source={require('../../assets/images/start/card-shadow-2.png')}
        style={abs(1019.96, 352.48, 176.8, 237.56)}
        resizeMode="contain"
      />
      <Image
        source={require('../../assets/images/start/card-shadow-1.png')}
        style={abs(1022.91, 356.85, 170.32, 228.84)}
        resizeMode="contain"
      />
      <Image
        source={require('../../assets/images/start/photo-card.png')}
        style={[abs(1029, 364, 159, 215), { borderRadius: 90 }]}
        resizeMode="cover"
      />

      <AuthButton
        label="로그인"
        variant="filled"
        style={abs(555, 525, 111, 22)}
        onPress={() => router.push('/login')}
      />
      <AuthButton
        label="회원가입"
        variant="outline"
        style={abs(683, 525, 110, 22)}
        onPress={() => router.push('/signup')}
      />

      <Image
        source={require('../../assets/images/start/icon-pen.png')}
        style={abs(457, 791, 30, 30)}
        resizeMode="contain"
      />
      <Text style={[abs(504, 786, 200, 20), styles.featureTitle]}>간편한 기록</Text>
      <Text style={[abs(504, 808, 200, 19), styles.featureSubtitle]}>다양한 형식으로 손쉽게</Text>

      <Image
        source={require('../../assets/images/start/icon-ai.png')}
        style={abs(766, 796, 32, 32)}
        resizeMode="contain"
      />
      <Text style={[abs(828, 791, 200, 20), styles.featureTitle]}>똑똑한 계획</Text>
      <Text style={[abs(823, 817, 200, 19), styles.featureSubtitle]}>취향에 맞춰 한 번에</Text>

      <Image
        source={require('../../assets/images/start/icon-share.png')}
        style={abs(1055, 803, 32, 32)}
        resizeMode="contain"
      />
      <Text style={[abs(1105, 796, 200, 20), styles.featureTitle]}>함께하는 여정</Text>
      <Text style={[abs(1105, 820, 200, 19), styles.featureSubtitle]}>기록을 공유하고 나누세요</Text>
    </ScreenCanvas>
  );
}

const styles = {
  yeoback: {
    fontFamily: FontFamily.logo,
    fontSize: 30,
    color: Colors.primaryMuted,
    textAlign: 'center' as const,
  },
  wordmark: {
    fontFamily: FontFamily.logo,
    fontSize: 90,
    color: Colors.primary,
  },
  tagline: {
    fontFamily: FontFamily.thin,
    fontSize: 18,
    color: Colors.textBody,
  },
  featureTitle: {
    fontFamily: FontFamily.light,
    fontSize: 17,
    color: Colors.primary,
  },
  featureSubtitle: {
    fontFamily: FontFamily.extraLight,
    fontSize: 14,
    color: Colors.primary,
  },
};
