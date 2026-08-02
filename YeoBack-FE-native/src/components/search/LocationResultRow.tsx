import { Pressable, Text, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  index: number;
  label: string;
  style?: ViewStyle;
  selected?: boolean;
  onPress?: () => void;
};

/** One numbered row in the restaurant "location picker" popover list. */
export function LocationResultRow({ index, label, style, selected, onPress }: Props) {
  return (
    <Pressable style={style} onPress={onPress}>
      <Text
        style={{
          fontFamily: selected ? FontFamily.bold : FontFamily.medium,
          fontSize: 18,
          color: selected ? '#3B6FD4' : Colors.primary,
        }}
      >
        {index}. {label}
      </Text>
    </Pressable>
  );
}
