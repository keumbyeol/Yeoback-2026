import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { HeartIcon, PinIcon } from '@/components/common/SharedIcons';

type Props = {
  category: string;
  title: string;
  location: string;
  /** Stand-in fill color for the (unavailable) place photo. */
  placeholderColor?: string;
  width?: number;
  height?: number;
  imageHeight?: number;
  style?: ViewStyle;
  /** Whether the heart badge renders filled. Defaults to true — this card only
   * ever appears inside "이미 찜한 장소" lists. */
  liked?: boolean;
  onToggleLike?: () => void;
  onAddToPlanner?: () => void;
};

/** Liked-place card used on the main 찜 page grid: photo + category badge +
 * favorite heart toggle + title + location + "add to planner" link. */
export function LikePlaceCard({
  category,
  title,
  location,
  placeholderColor = '#9FB2CC',
  width = 200,
  height = 217,
  imageHeight = 142,
  style,
  liked = true,
  onToggleLike,
  onAddToPlanner,
}: Props) {
  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius: 12,
          backgroundColor: Colors.white,
          overflow: 'hidden',
          boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.12)',
        },
        style,
      ]}
    >
      <View style={{ width: '100%', height: imageHeight, backgroundColor: placeholderColor }} />

      <View
        style={{
          position: 'absolute',
          left: 8,
          top: 17,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 6,
          backgroundColor: 'rgba(0, 31, 97, 0.7)',
        }}
      >
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: Colors.white }}>{category}</Text>
      </View>

      <Pressable
        onPress={onToggleLike}
        style={{
          position: 'absolute',
          right: 8,
          top: 10,
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <HeartIcon size={14} color={Colors.primary} filled={liked} />
      </Pressable>

      <Text
        numberOfLines={1}
        style={{
          position: 'absolute',
          left: 12,
          top: 148,
          right: 12,
          fontFamily: FontFamily.semiBold,
          fontSize: 18,
          color: Colors.textBody,
        }}
      >
        {title}
      </Text>

      <View style={{ position: 'absolute', left: 12, top: 174, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <PinIcon size={11} color="#7D8BB0" />
        <Text numberOfLines={1} style={{ fontFamily: FontFamily.regular, fontSize: 13, color: Colors.primaryMuted }}>
          {location}
        </Text>
      </View>

      <Pressable style={{ position: 'absolute', left: 12, top: 195 }} onPress={onAddToPlanner}>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: Colors.primaryMuted }}>+ 플래너에 추가</Text>
      </Pressable>
    </View>
  );
}
