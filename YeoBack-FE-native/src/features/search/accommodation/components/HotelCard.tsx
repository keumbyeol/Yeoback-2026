
import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';

import {
  ChevronRightIcon,
  HeartIcon,
  PinIcon,
} from '@/common/components/icon/SharedIcons';

import { getAccommodationImageSource } from '@/features/search/common/utils/accommodationDefaultImages';

type Props = {
  width: number;
  height: number;
  title: string;
  location: string;
  placeholderColor?: string;
  imageUrl?: string | null;
  style?: ViewStyle;
  liked?: boolean;
  onToggleLike?: () => void;
  onNaverMapPress?: () => void;
  onPress?: () => void;
};

export function HotelCard({
  width,
  height,
  title,
  location,
  placeholderColor = '#9FB2CC',
  imageUrl,
  style,
  liked,
  onToggleLike,
  onNaverMapPress,
  onPress,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();

  const isMobile = screenWidth < 768;
  const isCompact = isMobile || width < 560;

  const cardWidth = isMobile
    ? Math.min(width, Math.max(0, screenWidth - 32))
    : width;

  const imageWidth = isCompact
    ? Math.min(150, cardWidth * 0.36)
    : Math.min(228, cardWidth * 0.38);

  // 모바일에서는 세로형 카드, 데스크톱에서는 가로형 카드
  const imageHeight = isCompact
    ? Math.min(180, Math.max(120, height * 0.48))
    : height;

  const isDefaultImage = !imageUrl?.trim();

  const imageSource = getAccommodationImageSource(
    imageUrl,
    title,
    location,
  );

  return (
    <View
      className={`overflow-hidden rounded-xl bg-white shadow-md ${
        isCompact ? 'flex-col' : 'flex-row'
      }`}
      style={[
        {
          width: cardWidth,
          ...(isCompact
            ? { minHeight: height }
            : { height }),
        },
        style,
      ]}
    >
      {/* 숙소 이미지 */}
      <View
        className="relative shrink-0 overflow-hidden"
        style={
          isCompact
            ? {
                width: '100%',
                height: imageHeight,
                backgroundColor: isDefaultImage
                  ? '#FFFFFF'
                  : placeholderColor,
              }
            : {
                width: imageWidth,
                height,
                backgroundColor: isDefaultImage
                  ? '#FFFFFF'
                  : placeholderColor,
              }
        }
      >
        <Image
  source={imageSource}
  resizeMode="cover"
  style={{
    width: '100%',
    height: '100%',
  }}
/>

        {/* 찜 버튼 */}
        <Pressable
          onPress={event => {
            event.stopPropagation?.();
            onToggleLike?.();
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={liked ? '찜 취소' : '찜하기'}
          className="absolute left-2.5 top-2.5 z-20 h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm"
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
            transform: [
              { scale: pressed ? 0.96 : 1 },
            ],
          })}
        >
          <HeartIcon size={15} filled={liked} />
        </Pressable>
      </View>

      {/* 숙소 정보 */}
      <View
        className={`min-w-0 flex-1 justify-center ${
          isCompact ? 'px-4 py-4' : 'px-5 py-4'
        }`}
      >
        <Text
          className={`font-pretendard-semibold text-text ${
            isCompact
              ? 'text-[16px]'
              : 'text-[19px]'
          }`}
          numberOfLines={1}
        >
          {title}
        </Text>

        {/* 주소 */}
        <View className="mt-2.5 flex-row items-start gap-1.5">
          <PinIcon
            size={14}
            color="#7B8EA8"
          />

          <Text
            className="min-w-0 flex-1 font-pretendard text-[13px] leading-[19px] text-text-secondary"
            numberOfLines={2}
          >
            {location}
          </Text>
        </View>

        {/* 네이버 지도 */}
        <Pressable
          onPress={event => {
            event.stopPropagation?.();
            onNaverMapPress?.();
          }}
          accessibilityRole="link"
          accessibilityLabel={`${title} 네이버 지도에서 보기`}
          className="mt-4 min-h-8 self-start flex-row items-center justify-center gap-1.5 rounded-lg border border-[#CAD5E5] bg-white px-3"
          style={({ pressed }) => ({
            backgroundColor: pressed
              ? '#EAF2FF'
              : '#FFFFFF',
          })}
        >
          <PinIcon
            size={13}
            color="#315F9E"
          />

          <Text className="font-pretendard-medium text-[12px] text-text">
            네이버 지도에서 보기
          </Text>
        </Pressable>
      </View>

      {/* 구분선 */}
      <View
        className={`bg-[#DCE5F0] ${
          isCompact
            ? 'mx-4 h-px'
            : 'my-4 w-px'
        }`}
      />

      {/* 플래너 추가 */}
      <Pressable
        onPress={event => {
          event.stopPropagation?.();
          onPress?.();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${title} 플래너에 추가`}
        className={`items-center justify-center gap-1 ${
          isCompact
            ? 'min-h-12 flex-row px-4 py-2'
            : 'w-[92px]'
        }`}
        style={({ pressed }) => ({
          backgroundColor: pressed
            ? '#F5F8FC'
            : 'transparent',
        })}
      >
        <Text className="text-center font-pretendard text-[13px] leading-[18px] text-text">
          {isCompact
            ? '플래너 추가'
            : '플래너\n추가'}
        </Text>

        <ChevronRightIcon
          size={14}
          color="#315F9E"
        />
      </Pressable>
    </View>
  );
}
