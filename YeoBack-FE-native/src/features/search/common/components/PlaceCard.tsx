import { Image, Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { HeartIcon, PinIcon } from '@/common/components/icon/SharedIcons';

import { PlusIcon, StarIcon } from './icons';

type Props = {
  width: number;
  height: number;
  imageHeight: number;
  title: string;
  location: string;
  rating?: number;
  rank?: number;
  /** Stand-in fill color for the (unavailable) place photo. */
  placeholderColor?: string;
  /** 실제 장소 사진 URL. 있으면 이미지, 없으면 placeholderColor로 대체 */
  imageUrl?: string;
  addLabel?: string;
  style?: ViewStyle;
  onPress?: () => void;
  liked?: boolean;
  onToggleLike?: () => void;
  onAddPress?: () => void;
};

export function PlaceCard({
  width,
  height,
  imageHeight,
  title,
  location,
  rating,
  rank,
  placeholderColor = '#9FB2CC',
  imageUrl,
  addLabel = '플래너에 추가',
  style,
  onPress,
  liked,
  onToggleLike,
  onAddPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          width,
          height,
          borderRadius: 12,
          backgroundColor: Colors.white,
          overflow: 'hidden',
          boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.1)',
        },
        style,
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: '100%', height: imageHeight }}
          resizeMode="cover"
        />
      ) : (
        <View style={{ width: '100%', height: imageHeight, backgroundColor: placeholderColor }} />
      )}

      {rank !== undefined && (
        <View
          style={{
            position: 'absolute',
            left: 10,
            top: 10,
            minWidth: 22,
            height: 22,
            borderRadius: 11,
            paddingHorizontal: 6,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: Colors.white, fontSize: 13, fontFamily: FontFamily.semiBold }}>{rank}</Text>
        </View>
      )}

      <Pressable
        onPress={(e) => {
          e.stopPropagation?.();
          onToggleLike?.();
        }}
        hitSlop={6}
        style={{
          position: 'absolute',
          right: 10,
          top: 10,
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <HeartIcon size={15} color={Colors.primary} filled={liked} />
      </Pressable>

      <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text
            numberOfLines={1}
            style={{ fontFamily: FontFamily.semiBold, fontSize: 16, color: Colors.primary, flexShrink: 1 }}
          >
            {title}
          </Text>
          {rating !== undefined && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: 6 }}>
              <StarIcon size={13} />
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: Colors.primary }}>
                {rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
          <PinIcon size={11} color="#8A8A8A" />
          <Text numberOfLines={1} style={{ fontFamily: FontFamily.regular, fontSize: 12, color: '#8A8A8A' }}>
            {location}
          </Text>
        </View>
        <Pressable
          style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 6 }}
          onPress={(e) => {
            e.stopPropagation?.();
            onAddPress?.();
          }}
        >
          <PlusIcon size={10} color={Colors.primary} />
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: Colors.primary }}>{addLabel}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}