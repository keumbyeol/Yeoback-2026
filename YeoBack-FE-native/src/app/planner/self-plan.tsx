import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { CalendarIcon, ChevronDownIcon } from '@/components/common/SharedIcons';
import { WalletIcon } from '@/components/planner/icons';
import { EditPlanIcon } from '@/components/planner/modalIcons';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function SelfPlanScreen() {
  const router = useRouter();

  return (
    <ModalCard width={342} height={279} onRequestClose={() => router.back()}>
      <View style={abs(20, 18, 20, 20)}>
        <EditPlanIcon size={20} />
      </View>
      <Text style={[abs(50, 16, 260, 24), styles.title]}>일정 직접 계획</Text>
      <Text style={[abs(20, 50, 302, 20), styles.subtitle]}>여행의 기본적인 정보를 입력해 주세요</Text>

      <Text style={[abs(20, 100, 280, 20), styles.rowLabel]}>일정 제목</Text>
      <View style={[abs(20, 130, 302, 1), styles.divider]} />

      <View style={abs(20, 151, 16, 16)}>
        <CalendarIcon size={16} />
      </View>
      <Text style={[abs(46, 148, 200, 20), styles.rowLabel]}>여행 기간</Text>
      <View style={[abs(20, 180, 302, 1), styles.divider]} />

      <View style={abs(20, 204, 16, 16)}>
        <WalletIcon size={16} />
      </View>
      <View style={[abs(46, 201, 140, 20), { flexDirection: 'row', alignItems: 'center', gap: 2 }]}>
        <Text style={styles.rowLabel}>₩</Text>
        <ChevronDownIcon size={10} />
        <Text style={[styles.rowLabel, { marginLeft: 6 }]}>총 여행 예산</Text>
      </View>
      <View style={[abs(20, 232, 302, 1), styles.divider]} />
    </ModalCard>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.light,
    fontSize: 12,
    color: Colors.primaryMuted,
  },
  rowLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  divider: {
    backgroundColor: Colors.primaryMuted,
  },
};
