import { Image, Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ClockIcon } from '@/components/common/SharedIcons';

import { MoreIcon, PinIcon, WalletIcon } from './icons';

export type TimelineTag =
  | '교통'
  | '식당'
  | '숙소'
  | '관광'
  | '기타';

const TAG_COLORS: Record<TimelineTag, { bg: string; text: string }> = {
  교통: {
    bg: '#DCF4E3',
    text: '#1F8A45',
  },
  식당: {
    bg: '#FBEBC7',
    text: '#9A6A0B',
  },
  숙소: {
    bg: '#EFE1F7',
    text: '#7A3FA8',
  },
  관광: {
    bg: '#E7F8EE',
    text: '#2F7D4D',
  },
  기타: {
    bg: '#F1F3F6',
    text: '#697386',
  },
};

type Props = {
  style?: ViewStyle;

  /** 카드의 고정 높이가 아니라 최소 높이로만 사용됨 */
  height?: number;

  photoColor: string;

  /** 실제 장소 사진 URL. 있으면 이미지, 없으면 photoColor로 대체 */
  imageUrl?: string | null;

  tag?: TimelineTag;

  reserved?: boolean;

  title: string;

  location?: string;

  duration?: string;

  /** 일정 가격 */
  price?: string | null;

  /** 가격 통화 */
  currency?: string | null;

  onMorePress?: () => void;
};

/**
 * A single scheduled-item card in the Planner Timeline.
 *
 * 카드 안에 장소 정보 + 가격을 모두 포함한다.
 * 가격을 카드 바깥에 두지 않아 일정 카드의 너비가
 * 가격 길이에 따라 달라지지 않도록 한다.
 */
export function TimelineCard({
  style,
  height,
  photoColor,
  imageUrl,
  tag,
  reserved,
  title,
  location,
  duration,
  price,
  currency,
  onMorePress,
}: Props) {
  // 혹시 DB에 예전/예상 밖의 태그가 들어와도 카드 전체가 죽지 않도록 방어.
  const tagColor = tag
    ? TAG_COLORS[tag] ?? TAG_COLORS['기타']
    : null;

  return (
    <View
      style={[
        style,
        styles.card,
        height ? { minHeight: height } : null,
      ]}
    >
      {/* 장소 사진 */}
      <View style={styles.photoWrap}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.photo}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.photo,
              { backgroundColor: photoColor },
            ]}
          />
        )}
      </View>

      {/* 장소 정보 */}
      <View style={styles.body}>
        {(tagColor || reserved) && (
          <View style={styles.badgeRow}>
            {tag && tagColor && (
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor: tagColor.bg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    {
                      color: tagColor.text,
                    },
                  ]}
                >
                  {tag}
                </Text>
              </View>
            )}

            {reserved && (
              <View style={styles.reservedTag}>
                <Text style={styles.reservedText}>
                  예약완료
                </Text>
              </View>
            )}
          </View>
        )}

        {/* 장소 이름 */}
        <Text
          style={styles.title}
          numberOfLines={1}
        >
          {title}
        </Text>

        {/* 장소 / 소요시간 */}
        {(location || duration) && (
          <View style={styles.metaRow}>
            {location && (
              <View style={styles.metaItem}>
                <PinIcon
                  size={12}
                  color={Colors.primaryMuted}
                />

                <Text
                  style={styles.meta}
                  numberOfLines={1}
                >
                  {location}
                </Text>
              </View>
            )}

            {duration && (
              <View style={styles.metaItem}>
                <ClockIcon
                  size={12}
                  color={Colors.primaryMuted}
                />

                <Text style={styles.meta}>
                  {duration}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* 가격 */}
      {price && (
        <View style={styles.priceBlock}>
          <WalletIcon
            size={12}
            color={Colors.primary}
          />

          <Text
            style={styles.priceText}
            numberOfLines={1}
          >
            {currency ?? '₩'} {price}
          </Text>
        </View>
      )}

      {/* 더보기 버튼 */}
      <Pressable
        style={styles.moreButton}
        onPress={onMorePress}
      >
        <MoreIcon
          size={16}
          color={Colors.primaryMuted}
        />
      </Pressable>
    </View>
  );
}

const styles = {
  card: {
    position: 'relative' as const,

    flexDirection: 'row' as const,
    alignItems: 'center' as const,

    gap: 14,

    borderRadius: 12,

    backgroundColor: Colors.white,

    boxShadow:
      '0px 2px 10px rgba(0, 31, 97, 0.08)',

    paddingVertical: 12,
    paddingHorizontal: 14,

    /*
     * 오른쪽에 가격과 더보기 버튼이 들어가기 때문에
     * 장소 정보가 그 영역까지 침범하지 않도록 공간을 확보한다.
     */
    paddingRight: 105,
  },

  photoWrap: {
    width: 64,
    height: 52,

    borderRadius: 8,

    overflow: 'hidden' as const,

    flexShrink: 0,
  },

  photo: {
    width: '100%' as const,
    height: '100%' as const,
  },

  body: {
    flex: 1,

    minWidth: 0,

    gap: 4,
  },

  badgeRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,

    gap: 6,
  },

  tag: {
    alignSelf: 'flex-start' as const,

    borderRadius: 6,

    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  tagText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
  },

  reservedTag: {
    borderRadius: 6,

    paddingHorizontal: 8,
    paddingVertical: 2,

    backgroundColor: '#DCF4E3',
  },

  reservedText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,

    color: '#1F8A45',
  },

  title: {
    fontFamily: FontFamily.medium,
    fontSize: 15,

    color: Colors.primary,
  },

  metaRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,

    gap: 14,
  },

  metaItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,

    gap: 4,

    minWidth: 0,
  },

  meta: {
    fontFamily: FontFamily.light,
    fontSize: 12,

    color: Colors.primaryMuted,
  },

  /*
   * 가격은 카드 오른쪽에 고정
   */
  priceBlock: {
    position: 'absolute' as const,

    right: 32,

    top: '70%' as const,

    flexDirection: 'row' as const,
    alignItems: 'center' as const,

    gap: 4,

    transform: [
      {
        translateY: -8,
      },
    ],

    maxWidth: 80,
  },

  priceText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,

    color: Colors.primary,
  },

  /*
   * 더보기 버튼
   */
  moreButton: {
    position: 'absolute' as const,

    top: 10,
    right: 10,

    width: 20,
    height: 20,

    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
};
