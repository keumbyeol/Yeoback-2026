import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type IconComponent = (props: { size?: number; color?: string }) => React.ReactElement;

type Props = {
  icon?: IconComponent;
  label: string;
  caption?: string;
  selected?: boolean;
  width: number;
  height: number;
  onPress?: () => void;
  style?: ViewStyle;
};

const BORDER = '#BBD1F5';
const SELECTED_BG = '#D2E4FF';
const SELECTED_BORDER = '#6699E0';
const TEXT_COLOR = '#3B6FD4';
const CAPTION_COLOR = '#A8A8A8';

/**
 * One selectable option box used in the 찜 filter modal: either an icon +
 * label + caption tile ("정렬 기준" row) or a plain label(+caption) chip
 * ("카테고리" / "세부 카테고리" rows). Shared shape keeps the three filter
 * sections visually consistent.
 */
export function FilterOptionTile({ icon: Icon, label, caption, selected = false, width, height, onPress, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          width,
          height,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: selected ? SELECTED_BORDER : BORDER,
          backgroundColor: selected ? SELECTED_BG : Colors.white,
          alignItems: 'center',
          justifyContent: 'center',
          gap: Icon ? 4 : 2,
        },
        style,
      ]}
    >
      {Icon && (
        <View style={{ marginBottom: 2 }}>
          <Icon size={20} color={selected ? Colors.primary : TEXT_COLOR} />
        </View>
      )}
      <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 13, color: TEXT_COLOR }}>{label}</Text>
      {caption && <Text style={{ fontFamily: FontFamily.regular, fontSize: 9, color: CAPTION_COLOR }}>{caption}</Text>}
    </Pressable>
  );
}
