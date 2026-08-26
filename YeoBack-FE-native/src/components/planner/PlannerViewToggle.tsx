import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

/** "전체보기 / 일자별 보기" pill toggle shared by the Note and Data planner screens. */
export function PlannerViewToggle() {
  const [mode, setMode] = useState<'all' | 'byDate'>('all');

  return (
    <View style={styles.row}>
      <Pressable onPress={() => setMode('all')} style={[styles.pill, mode === 'all' && styles.pillActive]}>
        <Text style={[styles.label, mode === 'all' && styles.labelActive]}>전체보기</Text>
      </Pressable>
      <Pressable onPress={() => setMode('byDate')} style={[styles.pill, mode === 'byDate' && styles.pillActive]}>
        <Text style={[styles.label, mode === 'byDate' && styles.labelActive]}>일자별 보기</Text>
      </Pressable>
    </View>
  );
}

const styles = {
  row: {
    flexDirection: 'row' as const,
    gap: 8,
  },
  pill: {
    height: 20,
    paddingHorizontal: 12,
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
