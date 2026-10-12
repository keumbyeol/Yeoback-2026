
import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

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
  placeholderColor?: string;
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
      className="relative overflow-hidden rounded-xl bg-white"
      style={[
        {
          width,
          height,
          boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.1)',
        },
        style,
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          className="w-full"
          style={{ height: imageHeight }}
          resizeMode="cover"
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

      {rank !== undefined && (
        <View className="absolute left-[10px] top-[10px] z-10 h-[22px] min-w-[22px] items-center justify-center rounded-full bg-black/45 px-1.5">
          <Text className="font-pretendard-semibold text-[13px] text-white">
            {rank}
          </Text>
        </View>
      )}

      <Pressable
        onPress={(e) => {
          e.stopPropagation?.();
          onToggleLike?.();
        }}
        hitSlop={6}
        className="absolute right-[10px] top-[10px] z-10 h-7 w-7 items-center justify-center rounded-full bg-white/90"
      >
        <HeartIcon
          size={15}
          color="#173C76"
          filled={liked}
        />
      </Pressable>

      <View className="min-w-0 flex-1 px-3 pt-2">
        <View className="min-w-0 flex-row items-center justify-between">
          <Text
            numberOfLines={1}
            className="min-w-0 flex-1 font-pretendard-semibold text-[16px] text-text"
          >
            {title}
          </Text>

          {rating !== undefined && (
            <View className="ml-1.5 shrink-0 flex-row items-center gap-[3px]">
              <StarIcon size={13} />

              <Text className="font-pretendard-medium text-[13px] text-text">
                {rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>

        <View className="mt-1 min-w-0 flex-row items-center gap-1">
          <View className="shrink-0">
            <PinIcon size={11} color="#8A8A8A" />
          </View>

          <Text
            numberOfLines={1}
            className="min-w-0 flex-1 font-pretendard-regular text-[12px] text-text-secondary"
          >
            {location}
          </Text>
        </View>

        <Pressable
          className="mt-1.5 flex-row items-center gap-[3px] self-start"
          onPress={(e) => {
            e.stopPropagation?.();
            onAddPress?.();
          }}
        >
          <PlusIcon size={10} color="#173C76" />

          <Text
            numberOfLines={1}
            className="font-pretendard-medium text-[12px] text-text"
          >
            {addLabel}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}
