
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';
import { IconCamera } from '@/common/components/icon/Icons';

type Props = {
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function AvatarPicker({ size = 85, style }: Props) {
  const badgeSize = Math.round(size * 0.3);

  return (
    <View
      className="relative"
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    >
      <View
        className="rounded-full"
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: Colors.placeholder,
        }}
      />

      <View
        className="absolute items-center justify-center rounded-full bg-white shadow-sm"
        style={{
          right: -badgeSize * 0.15,
          bottom: -badgeSize * 0.15,
          width: badgeSize,
          height: badgeSize,
          borderRadius: badgeSize / 2,
        }}
      >
        <IconCamera
          size={badgeSize * 0.58}
          color={Colors.primary}
        />
      </View>
    </View>
  );
}
