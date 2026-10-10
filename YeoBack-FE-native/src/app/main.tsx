import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { AppShell } from '@/common/components/layout/AppShell';
import { FontFamily, Colors } from '@/constants/theme';

export default function MainScreen() {
  const router = useRouter();

  return (
    <AppShell activeRoute="/main" contentWidth={1343} contentHeight={954}>
      <Pressable
        onPress={() => router.push('/planner/new')}
        style={{ position: 'absolute', left: 82, top: 409, width: 245, height: 39 }}
      >
        <Text style={{ fontFamily: FontFamily.logo, fontSize: 35, color: Colors.primary }}>
          + 여행을 추가하세요
        </Text>
      </Pressable>
    </AppShell>
  );
}
