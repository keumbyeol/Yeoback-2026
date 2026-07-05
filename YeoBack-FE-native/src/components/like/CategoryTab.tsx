import { Pressable, Text, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  label: string;
  active?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
};

/** One "전체 / 관광지 / 숙소 / 식당" category pill on the main 찜 page. */
export function CategoryTab({ label, active = false, onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          height: 50,
          minWidth: 87,
          paddingHorizontal: 20,
          borderRadius: 14,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: active ? '#EAF2FF' : Colors.white,
          borderWidth: 1,
          borderColor: active ? Colors.primary : '#D8E0EC',
        },
        style,
      ]}
    >
      <Text
        style={{
          fontFamily: active ? FontFamily.semiBold : FontFamily.regular,
          fontSize: 20,
          color: active ? Colors.primary : Colors.textBody,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
