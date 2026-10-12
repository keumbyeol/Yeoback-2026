
import {
  Pressable,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';

import { SlidersIcon } from '@/common/components/icon/SharedIcons';
import { SearchIcon } from './icons';

type Props = {
  placeholder: string;
  width?: number;
  height?: number;
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  onFilterPress?: () => void;
  style?: ViewStyle;
};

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
  const compact = width !== undefined && width < 420;

  return (
    <View
      className={`min-w-0 flex-row items-center bg-white ${
        compact ? 'px-4' : 'px-[30px]'
      }`}
      style={[
        {
          width: width ?? '100%',
          height,
          borderRadius: height / 2,
          boxShadow: '0px 4px 14px rgba(0, 31, 97, 0.08)',
        },
        style,
      ]}
    >
      <View className="shrink-0">
        <SearchIcon
          size={compact ? 18 : 22}
          color="#173C76"
        />
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor="#A0AEC0"
        returnKeyType="search"
        className={`min-w-0 flex-1 font-pretendard-regular text-text ${
          compact ? 'ml-2 text-[14px]' : 'ml-[14px] text-[17px]'
        }`}
        style={{
          height: '100%',
          outlineStyle: 'none' as any,
        }}
      />

      <Pressable
        onPress={onFilterPress}
        className="shrink-0 items-center justify-center rounded-full bg-[#E7F1FF]"
        style={{
          width: Math.min(48, height - 12),
          height: Math.min(48, height - 12),
        }}
      >
        <SlidersIcon
          size={compact ? 17 : 20}
          color="#173C76"
        />
      </Pressable>
    </View>
  );
}
