
import { Pressable, Text, View } from 'react-native';

type FilterChipProps = {
  label: string;
  onRemove: () => void;
};

export function FilterChip({
  label,
  onRemove,
}: FilterChipProps) {
  return (
    <View className="min-h-7 flex-row items-center gap-[7px] rounded-full bg-[#EAF2FF] pl-[11px] pr-[7px]">
      <Text className="font-pretendard-medium text-[12px] text-text">
        {label}
      </Text>

      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={`${label} 필터 해제`}
        hitSlop={6}
        className="h-[20px] w-[20px] items-center justify-center rounded-full"
      >
        <Text className="font-pretendard-medium text-[16px] leading-[20px] text-[#5278B4]">
          ×
        </Text>
      </Pressable>
    </View>
  );
}
