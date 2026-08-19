import { useRouter } from 'expo-router';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { OptionButton } from '@/components/planner/OptionButton';
import { useAiRecommendDraft } from '@/lib/planner/aiRecommendDraft';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const COL_X = [70, 354];
const COL_W = 260;
const ROW_H = 38;
const ROW_GAP = 14;
const START_Y = 190;

const ROWS: { label: string; sublabel?: string }[][] = [
  [{ label: '혼자' }, { label: '친구' }],
  [{ label: '가족' }, { label: '부모님과' }],
  [{ label: '아이와', sublabel: '(초등생 이하)' }, { label: '연인' }],
  [{ label: '동료/선후배' }, { label: '반려 동물' }],
];

/** Step 3/6 — "일정": who the trip is with (companions). */
export default function AiRecommendPlan3() {
  const router = useRouter();
  const [draft, setDraft] = useAiRecommendDraft();
  const selected = draft.companions;

  return (
    <AiRecommendModal
      currentStep={3}
      footer={{ type: 'chevron', onPress: () => router.push('/planner/ai-recommend/plan-4') }}
    >
      {ROWS.map((row, rowIndex) => {
        const y = START_Y + rowIndex * (ROW_H + ROW_GAP);
        return row.map((item, colIndex) => (
          <OptionButton
            key={item.label}
            label={item.label}
            sublabel={item.sublabel}
            selected={selected === item.label}
            onPress={() => setDraft((d) => ({ ...d, companions: item.label }))}
            style={abs(COL_X[colIndex], y, COL_W, ROW_H)}
          />
        ));
      })}
    </AiRecommendModal>
  );
}
