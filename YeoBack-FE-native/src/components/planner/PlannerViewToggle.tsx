import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

type Props = {
  /** Left inset of the content pane inside the full canvas. */
  left: number;
  /** Top inset of the content pane inside the full canvas. */
  top: number;
  /** Local y (within the content pane) that the toggle row sits at. */
  localTop: number;
};

/** "전체보기 / 일자별 보기" pill toggle shared by the Note and Data planner screens. */
export function PlannerViewToggle({ left, top, localTop }: Props) {
  const [mode, setMode] = useState<'all' | 'byDate'>('all');

  return (
    <View style={[abs(left + 243, top + localTop, 250, 20), { pointerEvents: 'box-none' }]}>
      <Pressable onPress={() => setMode('all')} style={[abs(0, 0, 87, 20), styles.pill, mode === 'all' && styles.pillActive]}>
        <Text style={[styles.label, mode === 'all' && styles.labelActive]}>전체보기</Text>
      </Pressable>
      <Pressable onPress={() => setMode('byDate')} style={[abs(94, 0, 87, 20), styles.pill, mode === 'byDate' && styles.pillActive]}>
        <Text style={[styles.label, mode === 'byDate' && styles.labelActive]}>일자별 보기</Text>
      </Pressable>
    </View>
  );
}

const styles = {
  pill: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  pillActive: {
    backgroundColor: '#EAF2FF',
    borderColor: '#EAF2FF',
  },
  label: {
    fontFamily: FontFamily.light,
    fontSize: 12,
    color: Colors.primaryMuted,
  },
  labelActive: {
    color: Colors.primary,
    fontFamily: FontFamily.regular,
  },
};
