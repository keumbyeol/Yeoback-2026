import { Linking, Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ArrowUpRightIcon } from '../../common/components/icons';

type Props = {
  brand: string;
  color: string;
  url: string;
  width?: number;
  height?: number;
  fontSize?: number;
  style?: ViewStyle;
};

/** Flight screen's "예약 사이트 모아보기" grid tile: brand name (styled as a
 * lightweight text approximation of each site's real logo, since no image
 * asset is available) + a "사이트 방문" link button that opens the site's
 * real homepage in a new tab. */
export function BookingSiteCard({ brand, color, url, width = 210, height = 100, fontSize = 21, style }: Props) {
  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: Colors.primaryMuted,
          backgroundColor: Colors.white,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        },
        style,
      ]}
    >
      <Text style={{ fontFamily: FontFamily.bold, fontSize, color }}>{brand}</Text>
      <Pressable
        onPress={() => Linking.openURL(url)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          backgroundColor: '#EAF2FF',
          borderRadius: 6,
          paddingHorizontal: 12,
          paddingVertical: 5,
        }}
      >
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 12, color: Colors.primary }}>사이트 방문</Text>
        <ArrowUpRightIcon size={11} color={Colors.primary} />
      </Pressable>
    </View>
  );
}
