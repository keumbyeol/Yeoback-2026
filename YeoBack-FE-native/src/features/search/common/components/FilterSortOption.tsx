
import {
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import type { ReactElement } from 'react';

type IconComponent = (props: {
  size?: number;
  color?: string;
}) => ReactElement;

type Props = {
  icon: IconComponent;
  label: string;
  caption: string;
  active?: boolean;
  width?: number;
  height?: number;
  style?: ViewStyle;
};

export function FilterSortOption({
  icon: Icon,
  label,
  caption,
  active = false,
  width = 72,
  height = 64,
  style,
}: Props) {
  return (
    <Pressable
      className={`min-w-0 items-center justify-center gap-1 rounded-[10px] border px-1 ${
        active
          ? 'border-[#173C76] bg-[#E7F1FF]'
          : 'border-[#D8E0EC] bg-white'
      }`}
      style={[{ width, height }, style]}
    >
      <View
        className={`h-[22px] w-[22px] items-center justify-center rounded-full ${
          active ? 'bg-[#173C76]' : 'bg-transparent'
        }`}
      >
        <Icon
          size={14}
          color={active ? '#FFFFFF' : '#173C76'}
        />
      </View>

      <Text
        className="max-w-full text-center font-pretendard-medium text-[12px] text-text"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {label}
      </Text>

      <Text
        className="max-w-full text-center font-pretendard-regular text-[9px] text-text-secondary"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {caption}
      </Text>
    </Pressable>
  );
}
