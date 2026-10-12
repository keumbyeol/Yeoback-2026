
import type { ReactElement } from 'react';

import {
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { Colors } from '@/constants/theme';

type IconComponent = (props: {
  size?: number;
  color?: string;
}) => ReactElement;

type Props = {
  icon?: IconComponent;
  label: string;
  caption?: string;
  selected?: boolean;
  width: number;
  height: number;
  onPress?: () => void;
  style?: ViewStyle;
};

export function FilterOptionTile({
  icon: Icon,
  label,
  caption,
  selected = false,
  width,
  height,
  onPress,
  style,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={`items-center justify-center rounded-[8px] border ${
        selected
          ? 'border-filterOption-selectedBorder bg-filterOption-selectedBg'
          : 'border-filterOption-border bg-white'
      } ${Icon ? 'gap-1' : 'gap-[2px]'}`}
      style={[
        {
          width,
          height,
        },
        style,
      ]}
    >
      {Icon && (
        <View className="mb-[2px]">
          <Icon
            size={20}
            color={
              selected
                ? Colors.primary
                : '#3B6FD4'
            }
          />
        </View>
      )}

      <Text className="font-pretendard-semibold text-[13px] text-filterOption-text">
        {label}
      </Text>

      {caption && (
        <Text className="font-pretendard-regular text-[9px] text-filterOption-caption">
          {caption}
        </Text>
      )}
    </Pressable>
  );
}
