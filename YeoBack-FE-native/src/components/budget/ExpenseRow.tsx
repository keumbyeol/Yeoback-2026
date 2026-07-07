import { StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

type Props = {
  icon: React.ReactNode;
  title: string;
  category: string;
  amount: string;
  date: string;
  showDivider?: boolean;
};

/** One row of the "최근 지출 내역" list (repeated per expense). */
export function ExpenseRow({ icon, title, category, amount, date, showDivider = true }: Props) {
  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <View style={styles.iconBox}>{icon}</View>
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.category}>{category}</Text>
      </View>
      <View style={styles.amountCol}>
        <Text style={styles.amount}>{amount}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 100,
    paddingHorizontal: 50,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 31, 97, 0.15)',
  },
  iconBox: {
    width: 44,
    height: 44,
    marginRight: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: 6,
  },
  category: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#9C9C9C',
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  amount: {
    fontFamily: FontFamily.semiBold,
    fontSize: 18,
    color: Colors.primary,
    marginBottom: 6,
  },
  date: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#9C9C9C',
  },
});
