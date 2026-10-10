import { Pressable, Text, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  label: string;
  caption: string;
  active?: boolean;
  width?: number;
  height?: number;
  style?: ViewStyle;
};

/** One "카테고리" chip (bold label + small caption) used on the
 * attractions/restaurant filter modals. */
export function FilterCategoryChip({ label, caption, active = false, width = 68, height = 50, style }: Props) {
  return (
    <Pressable
      style={[
        {
          width,
          height,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: active ? Colors.primary : '#D8E0EC',
          backgroundColor: active ? '#EAF2FF' : Colors.white,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        },
        style,
      ]}
    >
      <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: Colors.primary }}>{label}</Text>
      <Text style={{ fontFamily: FontFamily.regular, fontSize: 9, color: '#8A8A8A' }}>{caption}</Text>
    </Pressable>
  );
}
