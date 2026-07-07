import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  name: string;
  logoText: string;
  logoColor: string;
  logoTextColor?: string;
  style?: ViewStyle;
};

/** One row of the reservation-site picker: a small brand-color logo badge
 * (text approximation — no real logo assets available) + the site name. */
export function ReservationSiteRow({ name, logoText, logoColor, logoTextColor = '#FFFFFF', style }: Props) {
  return (
    <Pressable style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 10,
          backgroundColor: logoColor,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: '#E5E9EF',
        }}
      >
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 11, color: logoTextColor }}>{logoText}</Text>
      </View>
      <Text
        style={{
          flex: 1,
          marginLeft: 16,
          textAlign: 'right',
          fontFamily: FontFamily.medium,
          fontSize: 16,
          color: Colors.primary,
        }}
      >
        {name}
      </Text>
    </Pressable>
  );
}
