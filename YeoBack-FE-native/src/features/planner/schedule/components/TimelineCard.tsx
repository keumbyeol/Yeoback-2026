import {
  Image,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { ClockIcon } from '@/common/components/icon/SharedIcons';
import { Colors, FontFamily } from '@/constants/theme';

import {
  MoreIcon,
  PinIcon,
  WalletIcon,
} from '../../tool/components/icons';


export type TimelineTag =
  | '교통'
  | '식당'
  | '숙소'
  | '관광'
  | '기타';


const TAG_COLORS: Record<
  TimelineTag,
  {
    bg: string;
    text: string;
  }
> = {
  교통: {
      bg: '#E7F1FF',
  text: '#2C67A8',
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

  /** 카드의 고정 높이가 아니라 최소 높이로만 사용 */
  height?: number;

  /** 이미지가 없을 때 보여줄 배경색 */
  photoColor: string;

  /** 실제 장소 사진 URL */
  imageUrl?: string | null;

  tag?: TimelineTag;

  reserved?: boolean;

  title: string;

  location?: string | null;

  duration?: string | null;

  /** 일정 가격 */
  price?: string | null;

  /** 가격 통화 */
  currency?: string | null;

  onMorePress?: () => void;
};


/**
 * 타임라인의 일정 카드
 *
 * AI 일정에서 null / undefined / 빈 문자열이 들어와도
 * React Native Web의 View 안에 잘못된 text node가
 * 생성되지 않도록 렌더링 조건을 boolean으로 정규화한다.
 */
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
  const tagColor = tag
    ? TAG_COLORS[tag] ?? TAG_COLORS['기타']
    : null;


  /*
   * AI 일정에서는 값이
   * null / undefined / '' 형태로 들어올 수 있으므로
   * JSX에서 문자열 자체를 조건으로 사용하지 않고
   * 명확한 boolean 값으로 변환한다.
   */
  const hasImage = Boolean(
    imageUrl && imageUrl.trim(),
  );

  const hasTag = Boolean(
    tag && tagColor,
  );

  const hasReserved = Boolean(
    reserved,
  );

  const hasLocation = Boolean(
    location && location.trim(),
  );

  const hasDuration = Boolean(
    duration && duration.trim(),
  );

  const hasPrice = Boolean(
    price && price.trim(),
  );

  const hasMeta =
    hasLocation || hasDuration;


  return (
    <View
      style={[
        styles.card,
        style,
        height !== undefined
          ? { minHeight: height }
          : null,
      ]}
    >
      {/* =================================================
          장소 사진
      ================================================= */}

      <View style={styles.photoWrap}>
        {hasImage ? (
          <Image
            source={{
              uri: imageUrl as string,
            }}
            style={styles.photo}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.photo,
              {
                backgroundColor: photoColor,
              },
            ]}
          />
        )}
      </View>


      {/* =================================================
          장소 정보
      ================================================= */}

      <View style={styles.body}>
        {/* 태그 / 예약완료 */}

        {(hasTag || hasReserved) && (
          <View style={styles.badgeRow}>
            {hasTag && (
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor:
                      tagColor!.bg,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    {
                      color:
                        tagColor!.text,
                    },
                  ]}
                >
                  {tag}
                </Text>
              </View>
            )}


            {hasReserved && (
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
          {title ?? ''}
        </Text>


        {/* 장소 주소 / 소요시간 */}

        {hasMeta && (
          <View style={styles.metaRow}>
            {hasLocation && (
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


            {hasDuration && (
              <View style={styles.metaItem}>
                <ClockIcon
                  size={12}
                  color={Colors.primaryMuted}
                />

                <Text
                  style={styles.meta}
                  numberOfLines={1}
                >
                  {duration}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>


      {/* =================================================
          가격
      ================================================= */}

      {hasPrice && (
        <View style={styles.priceBlock}>
          <WalletIcon
            size={12}
            color={Colors.primary}
          />

          <Text
            style={styles.priceText}
            numberOfLines={1}
          >
            {`${currency ?? '₩'} ${price}`}
          </Text>
        </View>
      )}


      {/* =================================================
          더보기
      ================================================= */}

      <Pressable
        style={styles.moreButton}
        onPress={onMorePress}
        hitSlop={6}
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
     * 오른쪽 가격 / 더보기 버튼 영역 확보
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