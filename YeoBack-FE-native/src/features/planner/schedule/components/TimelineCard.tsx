
import { Image, Pressable, Text, View, type ViewStyle, useWindowDimensions } from 'react-native';

import { ClockIcon } from '@/common/components/icon/SharedIcons';
import { Colors } from '@/constants/theme';
import { MoreIcon, PinIcon, WalletIcon } from '../../tool/components/icons';

export type TimelineTag = '교통' | '식당' | '숙소' | '관광' | '기타';

const TAG_COLORS: Record<TimelineTag, { bg: string; text: string }> = {
  교통: { bg: '#E7F1FF', text: '#2C67A8' },
  식당: { bg: '#FBEBC7', text: '#9A6A0B' },
  숙소: { bg: '#EFE1F7', text: '#7A3FA8' },
  관광: { bg: '#E7F8EE', text: '#2F7D4D' },
  기타: { bg: '#F1F3F6', text: '#697386' },
};

type Props = {
  style?: ViewStyle;
  height?: number;
  photoColor: string;
  imageUrl?: string | null;
  tag?: TimelineTag;
  reserved?: boolean;
  title: string;
  location?: string | null;
  duration?: string | null;
  price?: string | null;
  currency?: string | null;
  onMorePress?: () => void;
};

export function TimelineCard({
  style,
  height,
  photoColor,
  imageUrl,
  tag,
  reserved = false,
  title,
  location,
  duration,
  price,
  currency,
  onMorePress,
}: Props) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const tagColor = tag ? TAG_COLORS[tag] ?? TAG_COLORS['기타'] : null;
  const hasImage = Boolean(imageUrl && imageUrl.trim());
  const hasTag = Boolean(tag && tagColor);
  const hasReserved = Boolean(reserved);
  const hasLocation = Boolean(location && location.trim());
  const hasDuration = Boolean(duration && duration.trim());
  const hasPrice = Boolean(price && price.trim());
  const hasMeta = hasLocation || hasDuration;

  return (
    <View
      className={`relative min-w-0 flex-row items-center rounded-xl bg-white shadow-sm ${
        isMobile ? 'gap-2.5 px-2.5 py-3' : 'gap-3.5 px-3.5 py-3'
      }`}
      style={[
        style,
        height !== undefined ? { minHeight: height } : undefined,
        { paddingRight: isMobile ? 70 : 105 },
      ]}
    >
      {/* 장소 사진 */}
      <View
        className={`shrink-0 overflow-hidden rounded-lg ${
          isMobile ? 'h-12 w-12' : 'h-[52px] w-16'
        }`}
      >
        {hasImage ? (
          <Image
            source={{ uri: imageUrl as string }}
            className="h-full w-full"
            resizeMode="cover"
          />
        ) : (
          <View
            className="h-full w-full"
            style={{ backgroundColor: photoColor }}
          />
        )}
      </View>

      {/* 장소 정보 */}
      <View className="min-w-0 flex-1 gap-1">
        {(hasTag || hasReserved) && (
          <View className="flex-row flex-wrap items-center gap-1.5">
            {hasTag && tagColor && (
              <View
                className="self-start rounded-md px-2 py-0.5"
                style={{ backgroundColor: tagColor.bg }}
              >
                <Text
                  className="font-pretendard-medium text-[11px]"
                  style={{ color: tagColor.text }}
                >
                  {tag}
                </Text>
              </View>
            )}

            {hasReserved && (
              <View className="rounded-md bg-[#DCF4E3] px-2 py-0.5">
                <Text className="font-pretendard-medium text-[11px] text-[#1F8A45]">
                  예약완료
                </Text>
              </View>
            )}
          </View>
        )}

        <Text
          className={`font-pretendard-medium text-text ${
            isMobile ? 'text-[13px]' : 'text-[15px]'
          }`}
          numberOfLines={1}
        >
          {title ?? ''}
        </Text>

        {hasMeta && (
          <View className={`min-w-0 flex-row flex-wrap items-center ${isMobile ? 'gap-1.5' : 'gap-3.5'}`}>
            {hasLocation && (
              <View className="min-w-0 flex-row items-center gap-1">
                <PinIcon size={12} color={Colors.primaryMuted} />
                <Text
                  className="shrink font-pretendard-light text-[12px] text-text-muted"
                  numberOfLines={1}
                >
                  {location}
                </Text>
              </View>
            )}

            {hasDuration && (
              <View className="min-w-0 flex-row items-center gap-1">
                <ClockIcon size={12} color={Colors.primaryMuted} />
                <Text
                  className="shrink font-pretendard-light text-[12px] text-text-muted"
                  numberOfLines={1}
                >
                  {duration}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* 가격 */}
      {hasPrice && (
        <View
          className={`absolute bottom-3 flex-row items-center justify-end gap-1 ${
            isMobile ? 'right-2.5 max-w-[65px]' : 'right-8 max-w-[80px]'
          }`}
        >
          <WalletIcon size={12} color={Colors.primary} />
          <Text
            className={`shrink font-pretendard-medium text-text ${
              isMobile ? 'text-[11px]' : 'text-[13px]'
            }`}
            numberOfLines={1}
          >
            {`${currency ?? '₩'} ${price}`}
          </Text>
        </View>
      )}

      {/* 더보기 */}
      <Pressable
        className="absolute right-2.5 top-2.5 h-5 w-5 items-center justify-center"
        onPress={onMorePress}
        hitSlop={6}
      >
        <MoreIcon size={16} color={Colors.primaryMuted} />
      </Pressable>
    </View>
  );
}
