import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  left: number;
  top: number;
  title: string;
  dateRange: string;
  description: string;
  onMenuPress?: () => void;
};

const CARD_WIDTH = 788;
const CARD_HEIGHT = 125;
const PHOTO_WIDTH = 285;

/**
 * Horizontal trip-record card used on the "여행 기록" (trip-list) screen:
 * photo left, title/date/description right, kebab menu top-right.
 */
export function TripCard({ left, top, title, dateRange, description, onMenuPress }: Props) {
  return (
    <View
      style={{
        position: 'absolute',
        left,
        top,
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: Colors.white,
        overflow: 'hidden',
      }}
    >
      <View style={{ width: PHOTO_WIDTH, height: '100%', backgroundColor: Colors.placeholder }} />

      <View style={{ flex: 1, paddingLeft: 24, paddingTop: 22, paddingRight: 40 }}>
        <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.primary }}>{title}</Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 15, color: Colors.textBody, marginTop: 6 }}>
          {dateRange}
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 15, color: Colors.textBody, marginTop: 22 }}>
          {description}
        </Text>
      </View>

      <Pressable onPress={onMenuPress} style={{ position: 'absolute', right: 16, top: 20 }}>
        <Text style={{ fontSize: 20, lineHeight: 20, color: Colors.primaryMuted }}>⋮</Text>
      </Pressable>
    </View>
  );
}
