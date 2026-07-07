import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  left: number;
  top: number;
  title: string;
  location: string;
  duration: string;
  onPress?: () => void;
  onEditPress?: () => void;
};

const CARD_WIDTH = 172;
const PHOTO_HEIGHT = 120;

/**
 * Vertical grid card used on the "여행 도안" (trip-template) screen:
 * photo on top, title + favorite star, location + duration below.
 * A small edit (kebab) button overlays the photo's top-right corner.
 */
export function TemplateCard({ left, top, title, location, duration, onPress, onEditPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        position: 'absolute',
        left,
        top,
        width: CARD_WIDTH,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 6,
        backgroundColor: Colors.white,
        overflow: 'hidden',
      }}
    >
      <View style={{ width: '100%', height: PHOTO_HEIGHT, backgroundColor: Colors.placeholder }} />

      {onEditPress && (
        <Pressable
          onPress={onEditPress}
          hitSlop={8}
          style={{
            position: 'absolute',
            right: 6,
            top: 6,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 16, lineHeight: 16, color: Colors.primary }}>⋮</Text>
        </Pressable>
      )}

      <View style={{ paddingHorizontal: 10, paddingTop: 8, paddingBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text
            numberOfLines={1}
            style={{ fontFamily: FontFamily.semiBold, fontSize: 16, color: Colors.primary, flexShrink: 1 }}
          >
            {title}
          </Text>
          <Text style={{ fontSize: 16, color: Colors.primary }}>☆</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: Colors.textBody }}>{location}</Text>
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: Colors.textBody }}>{duration}</Text>
        </View>
      </View>
    </Pressable>
  );
}
