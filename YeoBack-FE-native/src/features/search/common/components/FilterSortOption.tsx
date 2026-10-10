import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type IconComponent = (props: { size?: number; color?: string }) => React.ReactElement;

type Props = {
  icon: IconComponent;
  label: string;
  caption: string;
  active?: boolean;
  width?: number;
  height?: number;
  style?: ViewStyle;
};

/** One "정렬 기준" option tile (icon + label + small caption) used on the
 * attractions/restaurant filter modals. */
export function FilterSortOption({ icon: Icon, label, caption, active = false, width = 72, height = 64, style }: Props) {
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
          gap: 4,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: active ? Colors.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={14} color={active ? Colors.white : Colors.primary} />
      </View>
      <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: Colors.primary }}>{label}</Text>
      <Text style={{ fontFamily: FontFamily.regular, fontSize: 8, color: '#8A8A8A' }}>{caption}</Text>
    </Pressable>
  );
}
