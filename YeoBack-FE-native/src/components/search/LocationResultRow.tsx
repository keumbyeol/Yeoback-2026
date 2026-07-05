import { Pressable, Text, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  index: number;
  label: string;
  style?: ViewStyle;
};

/** One numbered row in the restaurant "location picker" popover list. */
export function LocationResultRow({ index, label, style }: Props) {
  return (
    <Pressable style={style}>
      <Text style={{ fontFamily: FontFamily.medium, fontSize: 18, color: Colors.primary }}>
        {index}. {label}
      </Text>
    </Pressable>
  );
}
