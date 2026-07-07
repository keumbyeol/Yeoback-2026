import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  left: number;
  top: number;
  width: number;
  height: number;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
};

/**
 * Rounded-border section box used on the Settings screen ("프로필 설정",
 * "태그 관리"). Renders its title/subtitle header, then lays out `children`
 * absolutely positioned relative to this box's own top-left corner.
 */
export function SettingsCard({ left, top, width, height, title, subtitle, children }: Props) {
  return (
    <View style={[styles.box, { left, top, width, height }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(0, 31, 97, 0.2)',
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    paddingLeft: 58,
    paddingTop: 30,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    color: Colors.primary,
  },
  subtitle: {
    marginTop: 8,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textBody,
  },
});
