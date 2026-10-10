import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

import { IconCamera } from '@/common/components/icon/Icons';

type Props = {
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Gray placeholder avatar circle with a camera "upload" badge, used on My Page and Settings. */
export function AvatarPicker({ size = 85, style }: Props) {
  const badgeSize = Math.round(size * 0.3);
  return (
    <View style={[{ width: size, height: size }, style]}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: Colors.placeholder,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: -badgeSize * 0.15,
          bottom: -badgeSize * 0.15,
          width: badgeSize,
          height: badgeSize,
          borderRadius: badgeSize / 2,
          backgroundColor: Colors.white,
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0px 1px 4px rgba(0,0,0,0.2)',
        }}
      >
        <IconCamera size={badgeSize * 0.58} color={Colors.primary} />
      </View>
    </View>
  );
}
