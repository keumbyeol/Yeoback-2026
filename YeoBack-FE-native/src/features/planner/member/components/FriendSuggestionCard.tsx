
import {
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  name: string;
  email: string;
  avatarColor?: string;
  width: number;
  onPress?: () => void;
  style?: ViewStyle;
};

export function FriendSuggestionCard({
  name,
  email,
  avatarColor = '#D9D9D9',
  width,
  onPress,
  style,
}: Props) {
  return (
    <View
      className="min-w-0 rounded-[10px] border border-[#BBD1F5] bg-white p-[10px]"
      style={[
        {
          width,
          maxWidth: '100%',
        },
        style,
      ]}
    >
      <View className="min-w-0 flex-row items-center gap-2">
        <View
          className="h-7 w-7 shrink-0 rounded-full"
          style={{
            backgroundColor: avatarColor,
          }}
        />

        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            className="font-pretendard-semibold text-[13px]"
            style={{
              color: Colors.primary,
            }}
          >
            {name}
          </Text>

          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            className="font-pretendard text-[10px]"
            style={{
              color: Colors.primaryMuted,
            }}
          >
            {email}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onPress}
        className="mt-2 h-6 w-full items-center justify-center rounded-[6px] border bg-white active:opacity-70"
        style={{
          borderColor: Colors.primary,
        }}
      >
        <Text
          className="font-pretendard-medium text-[12px]"
          style={{
            color: Colors.primary,
          }}
        >
          추가
        </Text>
      </Pressable>
    </View>
  );
}
