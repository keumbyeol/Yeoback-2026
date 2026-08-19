import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { Colors, FontFamily } from '@/constants/theme';
import { useAiRecommendDraft } from '@/lib/planner/aiRecommendDraft';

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

// 4개 예산 눈금 — 탭하면 그 금액으로 선택됨(드래그 대신 탭 방식)
const TICKS = [
  { fraction: 0, amount: 500000 },
  { fraction: 1 / 3, amount: 1500000 },
  { fraction: 2 / 3, amount: 2500000 },
  { fraction: 1, amount: 5000000 },
];

const formatWon = (v: number) => `₩ ${v.toLocaleString('ko-KR')}`;

/** Step 6/6 — "예산": 눈금 탭으로 예산 선택 + "일정 생성하기" 액션. */
export default function AiRecommendPlan6() {
  const router = useRouter();
  const [draft, setDraft] = useAiRecommendDraft();
  const noPreference = draft.budget === null;

  // 아직 아무 것도 안 골랐으면 두 번째 눈금(150만원)을 기본값으로 보여줌
  const selectedAmount = draft.budget != null ? Number(draft.budget) : TICKS[1].amount;
  const nearestTick = TICKS.reduce((closest, t) =>
    Math.abs(t.amount - selectedAmount) < Math.abs(closest.amount - selectedAmount) ? t : closest
  );
  const handleX = TRACK_X + nearestTick.fraction * TRACK_W;

  const selectTick = (amount: number) => setDraft((d) => ({ ...d, budget: String(amount) }));
  const toggleNoPreference = () => setDraft((d) => ({ ...d, budget: d.budget === null ? String(TICKS[1].amount) : null }));

  return (
    <AiRecommendModal
      currentStep={6}
      footer={{
        type: 'button',
        label: '일정 생성하기',
        onPress: () => router.push('/planner/ai-recommend/loading'),
      }}
    >
      {!noPreference && (
        <Text style={[abs(handleX - 45, TRACK_Y - 34, 90, 18), styles.tooltip]}>{formatWon(nearestTick.amount)}</Text>
      )}

      <View style={[abs(TRACK_X, TRACK_Y, TRACK_W, 2), styles.track]} />
      {TICKS.map((tick) => {
        const cx = TRACK_X + tick.fraction * TRACK_W;
        const isHandle = !noPreference && tick.amount === nearestTick.amount;
        const size = isHandle ? 18 : 8;
        return (
          <Pressable
            key={tick.amount}
            hitSlop={10}
            onPress={() => selectTick(tick.amount)}
            style={[
              abs(cx - size / 2, TRACK_Y + 1 - size / 2, size, size),
              styles.dot,
              isHandle ? styles.dotHandle : styles.dotSmall,
            ]}
          />
        );
      })}
      {TICKS.map((tick) => {
        const cx = TRACK_X + tick.fraction * TRACK_W;
        return (
          <Text key={`label-${tick.amount}`} style={[abs(cx - 45, TRACK_Y + 20, 90, 18), styles.tickLabel]}>
            {formatWon(tick.amount)}
          </Text>
        );
      })}

      <Pressable
        onPress={toggleNoPreference}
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
