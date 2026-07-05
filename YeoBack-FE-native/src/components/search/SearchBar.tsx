import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { SlidersIcon } from '@/components/common/SharedIcons';

import { SearchIcon } from './icons';

type Props = {
  placeholder: string;
  width: number;
  height?: number;
  onFilterPress?: () => void;
  style?: ViewStyle;
};

/** Pill-shaped search field with a trailing filter button, reused across the
 * search screens (attractions / restaurant). Static mock — no live input. */
export function SearchBar({ placeholder, width, height = 68, onFilterPress, style }: Props) {
  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius: height / 2,
          backgroundColor: Colors.white,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 30,
          boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.08)',
        },
        style,
      ]}
    >
      <SearchIcon size={22} color={Colors.primary} />
      <Text style={{ marginLeft: 14, fontFamily: FontFamily.regular, fontSize: 17, color: Colors.primaryMuted }}>
        {placeholder}
      </Text>
      <View style={{ flex: 1 }} />
      <Pressable
        onPress={onFilterPress}
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: '#EAF2FF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <SlidersIcon size={20} color={Colors.primary} />
      </Pressable>
    </View>
  );
}
