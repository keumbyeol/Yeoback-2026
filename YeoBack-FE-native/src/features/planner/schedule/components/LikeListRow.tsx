import { Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { PinIcon } from '@/common/components/icon/SharedIcons';

type Props = {
  title: string;
  location: string;
  placeholderColor?: string;
  width: number;
  height?: number;
  style?: ViewStyle;
};

/** One saved-place row inside the planner's Like List modal (drag source for
 * the itinerary): title + location on the left, a small photo thumbnail on
 * the right. */
export function LikeListRow({ title, location, placeholderColor = '#9FB2CC', width, height = 76, style }: Props) {
  return (
    <View style={[{ width, height, flexDirection: 'row', alignItems: 'center' }, style]}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text numberOfLines={1} style={{ fontFamily: FontFamily.semiBold, fontSize: 17, color: Colors.primary }}>
          {title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
          <PinIcon size={11} color="#7D8BB0" />
          <Text numberOfLines={1} style={{ fontFamily: FontFamily.regular, fontSize: 12, color: Colors.primaryMuted }}>
            {location}
          </Text>
        </View>
      </View>
      <View style={{ width: 84, height: 58, borderRadius: 8, backgroundColor: placeholderColor }} />
    </View>
  );
}
