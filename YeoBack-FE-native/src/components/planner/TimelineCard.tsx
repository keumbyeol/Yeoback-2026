import { Image, Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { ClockIcon } from '@/components/common/SharedIcons';

import { MoreIcon, PinIcon, WalletIcon } from './icons';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export type TimelineTag = '교통' | '식당' | '숙소';

const TAG_COLORS: Record<TimelineTag, { bg: string; text: string }> = {
  교통: { bg: '#DCF4E3', text: '#1F8A45' },
  식당: { bg: '#FBEBC7', text: '#9A6A0B' },
  숙소: { bg: '#EFE1F7', text: '#7A3FA8' },
};

type Props = {
  style: ViewStyle;
  height: number;
  photoColor: string;
  /** 실제 장소 사진 URL. 있으면 이미지, 없으면 photoColor로 대체 */
  imageUrl?: string | null;
  tag?: TimelineTag;
  reserved?: boolean;
  title: string;
  location?: string;
  duration?: string;
  price?: string;
  currency?: string;
  onMorePress?: () => void;
};

/** A single scheduled-item card in the Planner Timeline, e.g. a flight, meal, or stay. */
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
  const showPhoto = height >= 90;

  return (
    <View style={[style, styles.card, { height }]}>
      {showPhoto && (
        imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={[abs(14, 14, 120, height - 28), { borderRadius: 8 }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[abs(14, 14, 120, height - 28), { backgroundColor: photoColor, borderRadius: 8 }]} />
        )
      )}
      <View style={abs(showPhoto ? 150 : 20, 10, 400, 22)}>
        {tag && (
          <View style={[styles.tag, { backgroundColor: TAG_COLORS[tag].bg }]}>
            <Text style={[styles.tagText, { color: TAG_COLORS[tag].text }]}>{tag}</Text>
          </View>
        )}
      </View>
      {/* 태그가 있으면 그만큼 자리를 차지해서 제목을 더 아래로 내려야 겹치지 않음 */}
      <Text style={[abs(showPhoto ? 150 : 20, tag ? 34 : 18, 420, 24), styles.title]}>{title}</Text>

      {(location || duration) && (
        <View style={abs(showPhoto ? 150 : 20, height - 30, 400, 20)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
            {location && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <PinIcon size={12} color={Colors.primaryMuted} />
                <Text style={styles.meta}>{location}</Text>
              </View>
            )}
            {duration && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <ClockIcon size={12} color={Colors.primaryMuted} />
                <Text style={styles.meta}>{duration}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {reserved && (
        <View style={[styles.reservedTag]}>
          <Text style={styles.reservedText}>예약완료</Text>
        </View>
      )}

      {price && (
        <View style={{ position: 'absolute', right: 20, top: height - 30, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <WalletIcon size={12} color={Colors.primary} />
          <Text style={styles.price}>
            {currency ?? '₩'} {price}
          </Text>
        </View>
      )}

      <Pressable style={{ position: 'absolute', right: 14, top: 14, width: 20, height: 20 }} onPress={onMorePress}>
        <MoreIcon size={16} color={Colors.primaryMuted} />
      </Pressable>
    </View>
  );
}

const styles = {
  card: {
    borderRadius: 12,
    backgroundColor: Colors.white,
    boxShadow: '0px 2px 10px rgba(0, 31, 97, 0.08)',
  },
  tag: {
    alignSelf: 'flex-start' as const,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  title: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    color: Colors.primary,
  },
  meta: {
    fontFamily: FontFamily.light,
    fontSize: 12,
    color: Colors.primaryMuted,
  },
  reservedTag: {
    position: 'absolute' as const,
    right: 40,
    top: 10,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: '#DCF4E3',
  },
  reservedText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#1F8A45',
  },
  price: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.primary,
  },
};
