import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { FontFamily, Colors } from '@/constants/theme';

export default function MainScreen() {
  const router = useRouter();

  return (
    <ScreenCanvas width={1655} height={1050}>
      <Header frameWidth={1655} />
      <Sidebar />

      <Pressable
        onPress={() => router.push('/planner/new')}
        style={{ position: 'absolute', left: 395, top: 505, width: 245, height: 39 }}
      >
        <Text style={{ fontFamily: FontFamily.logo, fontSize: 35, color: Colors.primary }}>
          + 여행을 추가하세요
        </Text>
      </Pressable>
    </ScreenCanvas>
  );
}
