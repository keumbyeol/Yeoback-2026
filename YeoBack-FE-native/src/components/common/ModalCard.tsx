import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

type Props = {
  width: number;
  height: number;
  onRequestClose?: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
};

/**
 * Full-viewport semi-transparent backdrop with a centered white rounded-corner
 * card sized exactly to a Figma modal frame's pixel dimensions. Children are
 * laid out with absolute position relative to the card's own origin (0,0).
 * Pressing the backdrop (outside the card) calls onRequestClose.
 */
export function ModalCard({ width, height, onRequestClose, children, style }: Props) {
  return (
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onRequestClose} />
      <View style={[{ width, height }, styles.card, style]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    minHeight: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
  },
});
