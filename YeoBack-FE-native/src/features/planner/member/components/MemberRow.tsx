import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { CrownIcon, KebabIcon } from '../../../global/wishlist/components/icons';

type Props = {
  name: string;
  email: string;
  avatarColor?: string;
  /** true for the trip owner ("나") — shows a "소유자" badge + crown instead of a kebab menu. */
  isOwner?: boolean;
  width: number;
  height?: number;
  style?: ViewStyle;
};

/** One row in the "현재 함께하는 일행" member list on the Add Friends modal. */
export function MemberRow({ name, email, avatarColor = '#D9D9D9', isOwner = false, width, height = 56, style }: Props) {
  return (
    <View style={[{ width, height, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }, style]}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: avatarColor }} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text numberOfLines={1} style={{ fontFamily: FontFamily.semiBold, fontSize: 14, color: Colors.primary }}>
          {name}
        </Text>
        <Text numberOfLines={1} style={{ fontFamily: FontFamily.regular, fontSize: 11, color: Colors.primaryMuted }}>
          {email}
        </Text>
      </View>
      {isOwner ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: Colors.primary }}>소유자</Text>
          <CrownIcon size={16} color={Colors.primary} />
        </View>
      ) : (
        <Pressable style={{ padding: 4 }}>
          <KebabIcon size={16} color={Colors.primary} />
        </Pressable>
      )}
    </View>
  );
}
