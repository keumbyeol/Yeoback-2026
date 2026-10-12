
import {
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  title: string;
  location: string;
  duration: string;
  onPress?: () => void;
  onEditPress?: () => void;
  style?: ViewStyle;
};

const CARD_WIDTH = 172;
const PHOTO_HEIGHT = 120;

export function TemplateCard({
  title,
  location,
  duration,
  onPress,
  onEditPress,
  style,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      className="overflow-hidden rounded-[6px] border bg-white"
      style={[
        {
          width: CARD_WIDTH,
          borderColor: Colors.border,
        },
        style,
      ]}
    >
      <View
        className="w-full"
        style={{
          height: PHOTO_HEIGHT,
          backgroundColor: Colors.placeholder,
        }}
      />

      {onEditPress && (
        <Pressable
          onPress={onEditPress}
          hitSlop={8}
          className="absolute right-[6px] top-[6px] h-[22px] w-[22px] items-center justify-center rounded-full"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
          }}
        >
          <Text
            className="text-[16px] leading-[16px]"
            style={{ color: Colors.primary }}
          >
            ⋮
          </Text>
        </Pressable>
      )}

      <View className="px-[10px] pb-[10px] pt-2">
        <View className="flex-row items-center justify-between">
          <Text
            numberOfLines={1}
            className="shrink font-pretendard-semibold text-[16px]"
            style={{ color: Colors.primary }}
          >
            {title}
          </Text>

          <Text
            className="text-[16px]"
            style={{ color: Colors.primary }}
          >
            ☆
          </Text>
        </View>

        <View className="mt-[6px] flex-row items-center justify-between">
          <Text
            className="font-pretendard-regular text-[13px]"
            style={{ color: Colors.textBody }}
          >
            {location}
          </Text>

          <Text
            className="font-pretendard-regular text-[13px]"
            style={{ color: Colors.textBody }}
          >
            {duration}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
