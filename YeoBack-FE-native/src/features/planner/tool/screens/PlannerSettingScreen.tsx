
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import AddFriendsModal from '@/features/planner/member/modals/AddFriendsModal';
import {
  AddPersonIcon,
  HeartOutlineIcon,
  MapFoldIcon,
  SaveIcon,
  ShareNodesIcon,
} from '@/features/planner/creation/components/modalIcons';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const ICON_SIZE = 48;
const CENTERS = [68, 172, 276, 380, 484];

export default function PlannerSettingScreen() {
  const router = useRouter();
  const [addFriendsVisible, setAddFriendsVisible] = useState(false);

  const items = [
    {
      icon: <SaveIcon size={ICON_SIZE} />,
      label: '저장하기',
      onPress: () => router.back(),
    },
    {
      icon: <AddPersonIcon size={ICON_SIZE} />,
      label: '일행 추가',
      onPress: () => setAddFriendsVisible(true),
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
    <>
      <ModalCard
        width={691}
        height={146}
        onRequestClose={() => router.back()}
      >
        {items.map((item, i) => (
          <Pressable
            key={item.label}
            onPress={item.onPress}
            style={abs(CENTERS[i] - 50, 18, 100)}
          >
            <View className="items-center">
              {item.icon}
            </View>

            <Text className="mt-2 text-center font-pretendard-regular text-[13px] text-primary">
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ModalCard>

      <AddFriendsModal
        visible={addFriendsVisible}
        onClose={() => setAddFriendsVisible(false)}
      />
    </>
  );
}
