import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  icon: React.ReactNode;
  label: string;
  amount: string;
  sub: string;
  percent: number;
  style?: StyleProp<ViewStyle>;
};

/** One of the 5 repeated "항목별 예산" cards (숙소/식비/교통/관광/기타). */
export function CategoryCard({ icon, label, amount, sub, percent, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.iconWrap}>{icon}</View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.sub}>{sub}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(100, Math.max(0, percent))}%` }]}>
          <Text style={styles.percentText}>{percent}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: 176,
    height: 277,
    borderWidth: 1,
    borderColor: 'rgba(0, 31, 97, 0.18)',
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    alignItems: 'center',
    paddingTop: 44,
  },
  iconWrap: {
    marginBottom: 24,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: Colors.primary,
    marginBottom: 16,
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: 4,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: '#9C9C9C',
  },
  track: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#EDF3FF',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontFamily: FontFamily.regular,
    fontSize: 8,
    color: Colors.white,
  },
});
