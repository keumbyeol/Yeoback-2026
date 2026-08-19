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

const ROWS: [string, string][] = [
  ['당일 치기', '1박 2일'],
  ['2박 3일', '3박 4일'],
  ['4박 5일', '5박 6일'],
  ['일주 이상', '이주 이상'],
];

/** Step 2/6 — "기간": pick a trip duration. */
export default function AiRecommendPlan2() {
  const router = useRouter();
  const [draft, setDraft] = useAiRecommendDraft();
  const selected = draft.duration;

  return (
    <AiRecommendModal
      currentStep={2}
      footer={{ type: 'chevron', onPress: () => router.push('/planner/ai-recommend/plan-3') }}
    >
      {ROWS.map((row, rowIndex) => {
        const y = START_Y + rowIndex * (ROW_H + ROW_GAP);
        return row.map((item, colIndex) => (
          <OptionButton
            key={item}
            label={item}
            selected={selected === item}
            onPress={() => setDraft((d) => ({ ...d, duration: item }))}
            style={abs(COL_X[colIndex], y, COL_W, ROW_H)}
          />
        ));
      })}
    </AiRecommendModal>
  );
}
