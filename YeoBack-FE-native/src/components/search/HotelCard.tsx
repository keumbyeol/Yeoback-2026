import { Image, Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ChevronRightIcon, HeartIcon } from '@/components/common/SharedIcons';

import { ParkingIcon, RestaurantIcon, StarIcon, WifiIcon } from './icons';

type Amenity = {
  icon: 'wifi' | 'parking' | 'restaurant';
  label: string;
};

type Props = {
  width: number;
  height: number;
  badge?: string;
  title: string;
  rating: string;
  reviewCount: string;
  location: string;
  amenities: Amenity[];
  price: string;
  placeholderColor?: string;
  imageUrl?: string;
  style?: ViewStyle;
  onPress?: () => void;
  liked?: boolean;
  onToggleLike?: () => void;
};

const amenityIcon = { wifi: WifiIcon, parking: ParkingIcon, restaurant: RestaurantIcon };

export function HotelCard({
  width,
  height,
  badge,
  title,
  rating,
  reviewCount,
  location,
  amenities,
  price,
  placeholderColor = '#9FB2CC',
  imageUrl,
  style,
  onPress,
  liked,
  onToggleLike,
}: Props) {
  return (
    <View
      style={[
        {
          width,
          height,
          flexDirection: 'row',
          backgroundColor: Colors.white,
          borderRadius: 10,
          overflow: 'hidden',
          boxShadow: '0px 2px 12px rgba(0, 31, 97, 0.08)',
        },
        style,
      ]}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={{ width: 228, height: '100%' }} resizeMode="cover" />
      ) : (
        <View style={{ width: 228, height: '100%', backgroundColor: placeholderColor }} />
      )}
      <Pressable
        onPress={onToggleLike}
        hitSlop={6}
        style={{
          position: 'absolute',
          left: 10,
          top: 10,
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <HeartIcon size={14} color={Colors.primary} filled={liked} />
      </Pressable>

      <View style={{ flex: 1, paddingHorizontal: 20, justifyContent: 'center' }}>
        {badge && (
          <View
            style={{
              alignSelf: 'flex-start',
              backgroundColor: '#EAF2FF',
              borderRadius: 4,
              paddingHorizontal: 8,
              paddingVertical: 3,
              marginBottom: 6,
            }}
          >
            <Text style={{ fontFamily: FontFamily.medium, fontSize: 11, color: Colors.primary }}>{badge}</Text>
          </View>
        )}
        <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 19, color: Colors.primary }}>{title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}>
          <StarIcon size={13} />
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: Colors.primary }}>{rating}</Text>
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A' }}>({reviewCount})</Text>
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: '#8A8A8A', marginLeft: 10 }}>
            {location}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 14 }}>
          {amenities.map((a) => {
            const Icon = amenityIcon[a.icon];
            return (
              <View key={a.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Icon size={14} color={Colors.primary} />
                <Text style={{ fontFamily: FontFamily.regular, fontSize: 12, color: '#606060' }}>{a.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={{ width: 1, height: '68%', backgroundColor: Colors.primaryMuted, alignSelf: 'center' }} />

      <View style={{ width: 140, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 12, color: '#8A8A8A' }}>1박 기준</Text>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 21, color: Colors.primary, marginTop: 4 }}>
          {price}
        </Text>
      </View>

      <View style={{ width: 1, height: '68%', backgroundColor: Colors.primaryMuted, alignSelf: 'center' }} />

      <Pressable onPress={onPress} style={{ width: 76, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: Colors.primary, textAlign: 'center' }}>
          플래너{'\n'}추가
        </Text>
        <ChevronRightIcon size={14} color={Colors.primary} />
      </Pressable>
    </View>
  );
}