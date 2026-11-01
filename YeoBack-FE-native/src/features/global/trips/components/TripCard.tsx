
import type { ReactNode } from 'react';
import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
  type ImageSourcePropType,
} from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';
import { getPlannerImageSource } from '@/features/global/trips/utils/plannerDefaultImages';

type BaseProps = {
  onPress?: () => void;
  style?: ViewStyle;
};

type TripProps = BaseProps & {
  variant?: 'trip';
  title: string;
  dateRange: string;
  description: string;
  imageUrl?: string | null;
  fallbackImage?: ImageSourcePropType;
  themes?: string[];
  companionType?: string | null;
  onMenuPress?: () => void;
  menuContent?: ReactNode;
};

type AddProps = BaseProps & {
  variant: 'add';
};

type Props = TripProps | AddProps;

const CARD_HEIGHT = 125;
const IMAGE_WIDTH = CARD_HEIGHT * (4 / 3);

export function TripCard(props: Props) {
  if (props.variant === 'add') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="여행 추가"
        onPress={props.onPress}
        className="w-full items-center justify-center rounded-md border-2 border-dashed border-[#173C76] bg-transparent"
        style={[
          {
            height: CARD_HEIGHT,
          },
          props.style,
        ]}
      >
        <Text className="font-pretendard-semibold text-[17px] text-[#173C76]">
          + 여행 추가
        </Text>
      </Pressable>
    );
  }

  const {
    title,
    dateRange,
    description,
    imageUrl,
    fallbackImage,
    themes = [],
    companionType,
    onPress,
    onMenuPress,
    menuContent,
    style,
  } = props;

  const imageSource =
    getPlannerImageSource(imageUrl) ?? fallbackImage;

  const tags = [
    ...(Array.isArray(themes) ? themes : []),
    ...(companionType ? [companionType] : []),
  ].filter(tag => Boolean(tag?.trim()));

  return (
    <Pressable
      onPress={onPress}
      className="relative z-[1] w-full flex-row rounded-md border border-[#A5B7D4] bg-white"
      style={[
        {
          height: CARD_HEIGHT,
          overflow: 'visible',
          zIndex: menuContent ? 20 : 1,
        },
        style,
      ]}
    >
      {/* 대표 이미지 영역: 4:3 비율 */}
      <View
        className="shrink-0 overflow-hidden rounded-l-md bg-white"
        style={{
          width: IMAGE_WIDTH,
          height: '100%',
        }}
      >
        {imageSource ? (
          <Image
            source={imageSource}
            resizeMode="cover"
            style={{
              width: '100%',
              height: '100%',
            }}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="font-pretendard text-[14px] text-[#7A91B3]">
              대표 사진 없음
            </Text>
          </View>
        )}
      </View>

      {/* 여행 정보 영역 */}
      <View className="min-w-0 flex-1 pb-2 pl-6 pr-12 pt-[22px]">
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FontFamily.semiBold,
            color: Colors.primary,
          }}
          className="text-[20px]"
        >
          {title}
        </Text>

        <Text
          numberOfLines={1}
          className="mt-1.5 text-[15px]"
          style={{
            fontFamily: FontFamily.regular,
            color: Colors.textBody,
          }}
        >
          {dateRange}
        </Text>

        {tags.length > 0 ? (
          <View className="mt-3 flex-row flex-wrap gap-x-2 gap-y-1">
            {tags.map((tag, index) => (
              <Text
                key={`${tag}-${index}`}
                className="font-pretendard text-[13px] text-primary-deep"
              >
                #{tag}
              </Text>
            ))}
          </View>
        ) : Boolean(description?.trim()) ? (
          <Text
            numberOfLines={1}
            className="mt-4 text-[15px]"
            style={{
              fontFamily: FontFamily.regular,
              color: Colors.textBody,
            }}
          >
            {description}
          </Text>
        ) : null}
      </View>

      {/* 더보기 메뉴 버튼 */}
      <Pressable
        onPress={event => {
          event.stopPropagation?.();
          onMenuPress?.();
        }}
        hitSlop={10}
        className="absolute right-[14px] top-4 z-[100] h-8 w-8 items-center justify-center"
      >
        <Text
          className="text-[22px] leading-[22px]"
          style={{
            color: Colors.primaryMuted,
          }}
        >
          ⋮
        </Text>
      </Pressable>

      {/* 메뉴 팝업 */}
      {menuContent && (
        <Pressable
          onPress={event => event.stopPropagation?.()}
          className="absolute right-[14px] top-12 z-[200] min-w-[130px] rounded-lg border bg-white"
          style={{
            borderColor: Colors.border,
            ...({
              boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.15)',
            } as ViewStyle),
          }}
        >
          {menuContent}
        </Pressable>
      )}
    </Pressable>
  );
}
