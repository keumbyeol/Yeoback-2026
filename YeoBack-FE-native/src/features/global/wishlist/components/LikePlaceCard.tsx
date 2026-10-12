
import { useEffect, useState } from 'react';

import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  Colors,
} from '@/constants/theme';

import {
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';

type Props = {
  category: string;
  title: string;
  location: string;
  imageUrl?: string | null;
  placeholderColor?: string;
  width?: number;
  height?: number;
  imageHeight?: number;
  style?: ViewStyle;
  liked?: boolean;
  onToggleLike?: () => void;
  onAddToPlanner?: () => void;
};

export function LikePlaceCard({
  category,
  title,
  location,
  imageUrl,
  placeholderColor = '#9FB2CC',
  width = 200,
  height = 217,
  imageHeight = 142,
  style,
  liked = true,
  onToggleLike,
  onAddToPlanner,
}: Props) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  const normalizedImageUrl = imageUrl?.trim() ?? '';

  const hasImage =
    normalizedImageUrl !== '' &&
    !imageError;

  return (
    <View
      className="overflow-hidden rounded-[12px] bg-white"
      style={[
        {
          width,
          height,
          boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.12)',
        },
        style,
      ]}
    >
      {hasImage ? (
        <Image
          source={{
            uri: normalizedImageUrl,
          }}
          className="w-full"
          style={{
            height: imageHeight,
            backgroundColor: placeholderColor,
          }}
          resizeMode="cover"
          onError={event => {
            console.error(
              '찜 카드 이미지 로드 실패:',
              normalizedImageUrl,
              event.nativeEvent,
            );

            setImageError(true);
          }}
        />
      ) : (
        <View
          className="w-full"
          style={{
            height: imageHeight,
            backgroundColor: placeholderColor,
          }}
        />
      )}

      <View
        className="absolute left-2 top-[17px] z-[5] rounded-[6px] px-[10px] py-1"
        style={{
          backgroundColor: 'rgba(0, 31, 97, 0.7)',
        }}
      >
        <Text className="font-pretendard-medium text-[13px] text-white">
          {category}
        </Text>
      </View>

      <Pressable
        onPress={event => {
          event.stopPropagation?.();
          onToggleLike?.();
        }}
        hitSlop={6}
        className="absolute right-2 top-[10px] z-10 h-7 w-7 items-center justify-center rounded-full"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          elevation: 10,
        }}
      >
        <HeartIcon
          size={14}
          color={Colors.primary}
          filled={liked}
        />
      </Pressable>

      <Text
        numberOfLines={1}
        className="absolute left-3 right-3 top-[148px] font-pretendard-semibold text-[18px]"
        style={{
          color: Colors.textBody,
        }}
      >
        {title}
      </Text>

      <View className="absolute left-3 right-3 top-[174px] flex-row items-center gap-1">
        <PinIcon
          size={11}
          color="#7D8BB0"
        />

        <Text
          numberOfLines={1}
          className="flex-1 font-pretendard-regular text-[13px]"
          style={{
            color: Colors.primaryMuted,
          }}
        >
          {location}
        </Text>
      </View>

      <Pressable
        className="absolute left-3 top-[195px]"
        onPress={event => {
          event.stopPropagation?.();
          onAddToPlanner?.();
        }}
      >
        <Text
          className="font-pretendard-regular text-[13px]"
          style={{
            color: Colors.primaryMuted,
          }}
        >
          + 플래너에 추가
        </Text>
      </Pressable>
    </View>
  );
}
