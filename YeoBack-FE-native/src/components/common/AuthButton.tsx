import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  label: string;
  variant: 'filled' | 'outline';
  onPress?: () => void;
  style?: ViewStyle;
};

export function AuthButton({ label, variant, onPress, style }: Props) {
  const isFilled = variant === 'filled';
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.base,
        isFilled ? styles.filled : styles.outline,
        style,
      ]}
    >
      <Text style={[styles.label, { color: isFilled ? Colors.white : Colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 22,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    backgroundColor: Colors.primary,
  },
  outline: {
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  label: {
    fontFamily: FontFamily.light,
    fontSize: 12,
    letterSpacing: 1.2,
  },
});
