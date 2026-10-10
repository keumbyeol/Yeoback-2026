import { Pressable, TextInput, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { SlidersIcon } from '@/common/components/icon/SharedIcons';

import { SearchIcon } from './icons';

type Props = {
  placeholder: string;
  width: number;
  height?: number;
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  onFilterPress?: () => void;
  style?: ViewStyle;
};

/** Pill-shaped search field with a trailing filter button, reused across the
 * search screens (attractions / restaurant). 실제 입력 가능한 검색창. */
export function SearchBar({
  placeholder,
  width,
  height = 68,
  value,
  onChangeText,
  onSubmitEditing,
  onFilterPress,
  style,
}: Props) {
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
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={Colors.primaryMuted}
        returnKeyType="search"
        style={{
          flex: 1,
          marginLeft: 14,
          height: '100%',
          fontFamily: FontFamily.regular,
          fontSize: 17,
          color: Colors.textBody,
          outlineStyle: 'none' as any,
        }}
      />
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