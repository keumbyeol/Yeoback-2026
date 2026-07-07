import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const TRACK_X = 70;
const TRACK_W = 503;
const TRACK_Y = 250;

// 4 ticks along the budget slider; the 2nd tick ("₩ 1,500,00") is the current
// value shown via the tooltip above the handle, so it has no label below it
// (matches the Figma reference, incl. its "00" — not "000" — formatting).
const TICKS = [
  { fraction: 0, value: '₩ 500,00' },
  { fraction: 1 / 3, value: '₩ 1,500,00', isHandle: true },
  { fraction: 2 / 3, value: '₩ 2,500,00' },
  { fraction: 1, value: '₩ 5,000,00' },
];

/** Step 6/6 — "예산": budget slider + final "일정 생성하기" action. */
export default function AiRecommendPlan6() {
  const router = useRouter();
  const [noPreference, setNoPreference] = useState(false);

  const handle = TICKS.find((t) => t.isHandle)!;
  const handleX = TRACK_X + handle.fraction * TRACK_W;

  return (
    <AiRecommendModal
      currentStep={6}
      footer={{
        type: 'button',
        label: '일정 생성하기',
        onPress: () => router.push('/planner/ai-recommend/loading'),
      }}
    >
      <Text style={[abs(handleX - 45, TRACK_Y - 34, 90, 18), styles.tooltip]}>{handle.value}</Text>

      <View style={[abs(TRACK_X, TRACK_Y, TRACK_W, 2), styles.track]} />
      {TICKS.map((tick) => {
        const cx = TRACK_X + tick.fraction * TRACK_W;
        const size = tick.isHandle ? 18 : 8;
        return (
          <View
            key={tick.value + tick.fraction}
            style={[
              abs(cx - size / 2, TRACK_Y + 1 - size / 2, size, size),
              styles.dot,
              tick.isHandle ? styles.dotHandle : styles.dotSmall,
            ]}
          />
        );
      })}
      {TICKS.filter((t) => !t.isHandle).map((tick) => {
        const cx = TRACK_X + tick.fraction * TRACK_W;
        return (
          <Text key={`label-${tick.value}-${tick.fraction}`} style={[abs(cx - 45, TRACK_Y + 20, 90, 18), styles.tickLabel]}>
            {tick.value}
          </Text>
        );
      })}

      <Pressable
        onPress={() => setNoPreference((v) => !v)}
        style={[abs(TRACK_X + TRACK_W - 110, TRACK_Y + 50, 110, 20), styles.checkboxRow]}
      >
        <View style={[styles.checkbox, noPreference && styles.checkboxChecked]} />
        <Text style={styles.checkboxLabel}>상관 없음</Text>
      </Pressable>
    </AiRecommendModal>
  );
}

const styles = {
  tooltip: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  track: {
    backgroundColor: Colors.primaryShadow,
    borderRadius: 1,
  },
  dot: {
    borderRadius: 999,
  },
  dotSmall: {
    backgroundColor: Colors.primary,
  },
  dotHandle: {
    backgroundColor: Colors.white,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  tickLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  checkboxRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 6,
  },
  checkbox: {
    width: 14,
    height: 14,
    borderWidth: 1.3,
    borderColor: Colors.primary,
    borderRadius: 3,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
  },
  checkboxLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.primary,
  },
};
