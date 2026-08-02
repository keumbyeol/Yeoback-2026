import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  name: string;
  logoText: string;
  logoColor: string;
  logoTextColor?: string;
  style?: ViewStyle;
  selected?: boolean;
  onPress?: () => void;
};

/** One row of the reservation-site picker: a small brand-color logo badge
 * (text approximation — no real logo assets available) + the site name. */
export function ReservationSiteRow({
  name,
  logoText,
  logoColor,
  logoTextColor = '#FFFFFF',
  style,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable style={[{ flexDirection: 'row', alignItems: 'center' }, style]} onPress={onPress}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 10,
          backgroundColor: logoColor,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: selected ? 2 : 1,
          borderColor: selected ? '#3B6FD4' : '#E5E9EF',
        }}
      >
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: logoTextColor }}>{logoText}</Text>
      </View>
      <Text
        style={{
          flex: 1,
          marginLeft: 16,
          textAlign: 'right',
          fontFamily: selected ? FontFamily.bold : FontFamily.medium,
          fontSize: 16,
          color: selected ? '#3B6FD4' : Colors.primary,
        }}
      >
        {name}
      </Text>
    </Pressable>
  );
}
