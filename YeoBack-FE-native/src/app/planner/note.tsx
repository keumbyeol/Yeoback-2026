import { Pressable, Text, View } from 'react-native';

import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { NoteToolbar } from '@/components/planner/NoteToolbar';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { PlannerViewToggle } from '@/components/planner/PlannerViewToggle';
import { ArrowCircleIcon } from '@/components/planner/icons';
import { Colors, FontFamily } from '@/constants/theme';

const PANE_LEFT = 313;
const PANE_TOP = 96;

const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left: PANE_LEFT + left,
  top: PANE_TOP + top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function NoteScreen() {
  return (
    <ScreenCanvas width={1655} height={1123}>
      <Header frameWidth={1655} />
      <Sidebar activeRoute="/planner/note" />

      <PlannerTripHeader left={PANE_LEFT} top={PANE_TOP} title="도쿄 여행" dateRange="2026.07.11 - 2026.07.15" />

      <Pressable style={c(163, 199, 32, 32)}>
        <ArrowCircleIcon size={32} />
      </Pressable>

      <NoteToolbar left={PANE_LEFT} top={PANE_TOP} />
      <View style={[c(163, 236, 1095, 1), { backgroundColor: Colors.primaryMuted }]} />

      <PlannerViewToggle left={PANE_LEFT} top={PANE_TOP} localTop={271} />

      <Text style={[c(163, 320, 500, 24), styles.placeholder]}>자유롭게 여행을 계획하세요</Text>

      <Text style={[c(900, 885, 350, 24), styles.expenseText]}>예상 지출 금액 : ₩ 586,000</Text>
      <Text style={[c(1150, 908, 103, 20), styles.expenseText]}>¥ 1,000</Text>
    </ScreenCanvas>
  );
}

const styles = {
  placeholder: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
  },
  expenseText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
    textAlign: 'right' as const,
  },
};
