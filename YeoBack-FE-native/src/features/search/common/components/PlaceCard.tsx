
import {
  Image,
  Linking,
  Platform,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';

import { PlusIcon, StarIcon } from './icons';

import {
  getPlaceImageSource,
  type PlaceImageType,
} from '@/features/global/trips/utils/placeDefaultImages';

type Props = {
  width: number;
  height: number;
  imageHeight: number;
  title: string;
  location: string;
  rating?: number;
  rank?: number;
  placeholderColor?: string;
  imageUrl?: string | null;
  placeType?: PlaceImageType;
  addLabel?: string;
  style?: ViewStyle;
  onPress?: () => void;
  liked?: boolean;
  onToggleLike?: () => void;
  onAddPress?: () => void;
  onNaverMapPress?: () => void;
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
  placeType = 'place',
  addLabel = '플래너에 추가',
  style,
  onPress,
  liked,
  onToggleLike,
  onAddPress,
  onNaverMapPress,
}: Props) {
  const imageSource = getPlaceImageSource(
    imageUrl,
    placeType,
    title,
    location,
  );

  const isDefaultImage = !imageUrl?.trim();

  // 네이버 지도에서 해당 장소 검색
  const handleOpenNaverMap = async () => {
    if (onNaverMapPress) {
      onNaverMapPress();
      return;
    }

    const cleanPlaceName = title
      .replace(/\([^)]*\)/g, '')
      .trim();

    const searchQuery = [cleanPlaceName, location]
      .filter(Boolean)
      .join(' ')
      .trim();

    if (!searchQuery) return;

    const encodedQuery = encodeURIComponent(searchQuery);

    const webUrl =
      `https://map.naver.com/p/search/${encodedQuery}`;

    const deepLink =
      `nmap://search?query=${encodedQuery}`;

    try {
      if (Platform.OS === 'web') {
        await Linking.openURL(webUrl);
        return;
      }

      const supported = await Linking.canOpenURL(deepLink);

      if (supported) {
        await Linking.openURL(deepLink);
        return;
      }

      await Linking.openURL(webUrl);
    } catch (error) {
      console.error('네이버 지도 열기 실패:', error);

      try {
        await Linking.openURL(webUrl);
      } catch (fallbackError) {
        console.error(
          '네이버 지도 웹 열기 실패:',
          fallbackError,
        );
      }
    }
  };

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
      {/* 장소 이미지 */}
      <View
        className="w-full items-center justify-center overflow-hidden"
        style={{
          height: imageHeight,
          backgroundColor: isDefaultImage
            ? '#FFFFFF'
            : placeholderColor,
        }}
      >
        <Image
          source={imageSource}
          resizeMode={isDefaultImage ? 'contain' : 'cover'}
          style={{
            width: '100%',
            height: '100%',
          }}
        />
      </View>

      {/* 인기 순위 */}
      {rank !== undefined && (
        <View className="absolute left-[10px] top-[10px] z-10 h-[22px] min-w-[22px] items-center justify-center rounded-full bg-black/45 px-1.5">
          <Text className="font-pretendard-semibold text-[13px] text-white">
            {rank}
          </Text>
        </View>
      )}

      {/* 찜 버튼 */}
      <Pressable
        onPress={event => {
          event.stopPropagation?.();
          onToggleLike?.();
        }}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={liked ? '찜 취소' : '찜하기'}
        className="absolute right-[10px] top-[10px] z-10 h-7 w-7 items-center justify-center rounded-full bg-white/90"
      >
        <HeartIcon
          size={15}
          color="#173C76"
          filled={liked}
        />
      </Pressable>

      {/* 카드 내용 */}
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

        {/* 주소 */}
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

        {/* 하단 기능 버튼 */}
        <View className="mt-1.5 flex-row items-center justify-between gap-1">
          {/* 플래너에 추가 */}
          <Pressable
            className="min-w-0 flex-row items-center gap-[3px] self-start"
            onPress={event => {
              event.stopPropagation?.();
              onAddPress?.();
            }}
            accessibilityRole="button"
            accessibilityLabel={`${title} 플래너에 추가`}
          >
            <PlusIcon size={10} color="#173C76" />

            <Text
              numberOfLines={1}
              className="font-pretendard-medium text-[11px] text-text"
            >
              {addLabel}
            </Text>
          </Pressable>

          {/* 네이버 지도에서 보기 */}
          <Pressable
            onPress={event => {
              event.stopPropagation?.();
              void handleOpenNaverMap();
            }}
            accessibilityRole="link"
            accessibilityLabel={`${title} 네이버 지도에서 보기`}
            hitSlop={5}
            className="shrink-0 flex-row items-center gap-[3px] self-start"
          >
            <PinIcon size={10} color="#315F9E" />

            <Text
              numberOfLines={1}
              className="font-pretendard-medium text-[10px] text-[#315F9E]"
            >
              지도 보기
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}
