import { useState } from 'react';
import { Pressable, ScrollView, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  style?: ViewStyle;
};

/** Popover field for picking one value from a short fixed list (e.g. a
 * destination city), replacing a plain free-text input. */
export function SelectPickerField({ value, options, onChange, style }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={[style, open && styles.wrapperOpen]}>
      <Pressable onPress={() => setOpen((v) => !v)}>
        <Text style={styles.valueText}>{value}</Text>
      </Pressable>

      {open && (
        <View style={styles.popover}>
          <ScrollView style={styles.scrollArea}>
            {options.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                style={[styles.row, opt === value && styles.rowSelected]}
              >
                <Text style={[styles.rowText, opt === value && styles.rowTextSelected]}>{opt}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = {
  wrapperOpen: {
    zIndex: 100,
  },
  valueText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
  },
  popover: {
    position: 'absolute' as const,
    top: 26,
    left: 0,
    width: 160,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 6px 18px rgba(0, 31, 97, 0.18)',
    paddingVertical: 6,
    zIndex: 30,
    maxHeight: 220,
    overflow: 'hidden' as const,
  },
  scrollArea: {
    maxHeight: 220,
  },
  row: {
    height: 32,
    justifyContent: 'center' as const,
    paddingHorizontal: 14,
  },
  rowSelected: {
    backgroundColor: '#EAF2FF',
  },
  rowText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  rowTextSelected: {
    fontFamily: FontFamily.semiBold,
  },
};
