import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  name: string;
  email: string;
  avatarColor?: string;
  width: number;
  onPress?: () => void;
  style?: ViewStyle;
};

/** Recent-friend suggestion card used in the Add Friends modal's "최근 일행"
 * row: avatar + name + email, with a small "추가" action button below. */
export function FriendSuggestionCard({ name, email, avatarColor = '#D9D9D9', width, onPress, style }: Props) {
  return (
    <View
      style={[
        {
          width,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: '#BBD1F5',
          padding: 10,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: avatarColor }} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontFamily: FontFamily.semiBold, fontSize: 13, color: Colors.primary }}>
            {name}
          </Text>
          <Text numberOfLines={1} style={{ fontFamily: FontFamily.regular, fontSize: 10, color: Colors.primaryMuted }}>
            {email}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onPress}
        style={{
          marginTop: 8,
          height: 24,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: Colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: Colors.primary }}>추가</Text>
      </Pressable>
    </View>
  );
}
