import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = { onPress: () => void };

export default function CreatePlannerCard({ onPress }: Props) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="rounded-card border border-border-light bg-primary-lighter p-5" style={{ gap: 12 }}>
      <View className="h-12 w-12 items-center justify-center rounded-full bg-surface"><Ionicons name="add" size={27} color="#397FC2" /></View>
      <View style={{ gap: 5 }}>
        <Text className="font-pretendard-semibold text-lg text-text">새로운 여행을 시작해 볼까요?</Text>
        <Text className="font-pretendard-regular text-sm text-text-secondary">새 플래너를 만들고 일행과 함께 여행을 계획해 보세요.</Text>
      </View>
      <View className="flex-row items-center" style={{ gap: 6 }}>
        <Text className="font-pretendard-semibold text-sm text-primary-dark">새 플래너 만들기</Text>
        <Ionicons name="arrow-forward" size={16} color="#397FC2" />
      </View>
    </Pressable>
  );
}
