import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import {
  AddPersonIcon,
  CreateNewIcon,
  HeartOutlineIcon,
  MapFoldIcon,
  SaveIcon,
  ShareNodesIcon,
} from '@/features/planner/creation/components/modalIcons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const ICON_SIZE = 48;
const CENTERS = [68, 172, 276, 380, 484, 588];

export default function PlannerSettingScreen() {
  const router = useRouter();

  const items = [
    {
      icon: <CreateNewIcon size={ICON_SIZE} />,
      label: '새로 만들기\n불러오기',
      onPress: () => router.push('/planner/creation/new'),
    },
    {
      icon: <SaveIcon size={ICON_SIZE} />,
      label: '저장하기',
      onPress: () => router.back(),
    },
    {
      icon: <AddPersonIcon size={ICON_SIZE} />,
      label: '일행 추가',
      onPress: () => router.push('/planner/member/add-friends'),
    },
    {
      icon: <HeartOutlineIcon size={ICON_SIZE} />,
      label: '찜 목록',
      onPress: () => router.push('/global/wishlist/like-list'),
    },
    {
      icon: <MapFoldIcon size={ICON_SIZE} />,
      label: '지도 & 장소',
      onPress: () => router.push('/planner/map/map'),
    },
    {
      icon: <ShareNodesIcon size={ICON_SIZE} />,
      label: '여행 공유하기',
      onPress: () => router.back(),
    },
  ];

  return (
    <ModalCard width={691} height={146} onRequestClose={() => router.back()}>
      {items.map((item, i) => (
        <Pressable
          key={item.label}
          onPress={item.onPress}
          style={abs(CENTERS[i] - 50, 18, 100)}
        >
          <View style={{ alignItems: 'center' }}>
            {item.icon}
          </View>
          <Text style={styles.label}>{item.label}</Text>
        </Pressable>
      ))}
    </ModalCard>
  );
}

const styles = {
  label: {
    marginTop: 8,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
};