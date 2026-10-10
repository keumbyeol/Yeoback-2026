import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  label: string;
  /** Small trailing text on the same line, e.g. "(초등생 이하)" or a pace description. */
  sublabel?: string;
  selected: boolean;
  onPress: () => void;
  style?: ViewStyle;
};

/**
 * Toggleable outline box reused across the AI Recommend wizard's option
 * grids (destination, duration, companions, travel pace). The Figma
 * reference only shows the unselected state; the filled/selected treatment
 * mirrors the active step-dot styling used in AiRecommendModal so the two
 * stay visually consistent.
 */
export function OptionButton({ label, sublabel, selected, onPress, style }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.base, selected ? styles.selected : styles.unselected, style]}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: selected ? Colors.white : Colors.primary }]}>{label}</Text>
        {sublabel ? (
          <Text style={[styles.sublabel, { color: selected ? 'rgba(255,255,255,0.85)' : Colors.textBody }]}>
            {' '}
            {sublabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
    borderWidth: 1.3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unselected: {
    backgroundColor: Colors.white,
    borderColor: Colors.primary,
  },
  selected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  sublabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
  },
});
