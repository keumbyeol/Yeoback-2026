
import {
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';

import {
  CrownIcon,
  KebabIcon,
} from '../../../global/wishlist/components/icons';

type Props = {
  name: string;
  email: string;
  avatarColor?: string;
  /** true for the trip owner ("나") */
  isOwner?: boolean;
  width: number;
  height?: number;
  style?: ViewStyle;
};

export function MemberRow({
  name,
  email,
  avatarColor = '#D9D9D9',
  isOwner = false,
  width,
  height = 56,
  style,
}: Props) {
  return (
    <View
      className="max-w-full min-w-0 flex-row items-center px-[14px]"
      style={[
        {
          width,
          height,
        },
        style,
      ]}
    >
      <View
        className="h-[34px] w-[34px] shrink-0 rounded-full"
        style={{
          backgroundColor: avatarColor,
        }}
      />

      <View className="ml-[10px] min-w-0 flex-1">
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          className="font-pretendard-semibold text-[14px]"
          style={{
            color: Colors.primary,
          }}
        >
          {name}
        </Text>

        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          className="font-pretendard text-[11px]"
          style={{
            color: Colors.primaryMuted,
          }}
        >
          {email}
        </Text>
      </View>

      {isOwner ? (
        <View className="ml-2 shrink-0 flex-row items-center gap-1">
          <Text
            className="font-pretendard-medium text-[13px]"
            style={{
              color: Colors.primary,
            }}
          >
            소유자
          </Text>

          <CrownIcon
            size={16}
            color={Colors.primary}
          />
        </View>
      ) : (
        <Pressable className="ml-2 shrink-0 p-1">
          <KebabIcon
            size={16}
            color={Colors.primary}
          />
        </Pressable>
      )}
    </View>
  );
}
