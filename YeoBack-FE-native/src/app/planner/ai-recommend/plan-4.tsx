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

const THEMES: [string, string][] = [
  ['자연', '맛집'],
  ['쇼핑', '역사/문화'],
  ['액티비티', '힐링'],
  ['야경', '카페'],
];

/** Step 4/6 — "테마": 원하는 여행 테마를 여러 개 고를 수 있음(다중선택). */
export default function AiRecommendPlan4() {
  const router = useRouter();
  const [draft, setDraft] = useAiRecommendDraft();

  const toggleTheme = (theme: string) => {
    setDraft((d) => ({
      ...d,
      themes: d.themes.includes(theme) ? d.themes.filter((t) => t !== theme) : [...d.themes, theme],
    }));
  };

  return (
    <AiRecommendModal
      currentStep={4}
      footer={{ type: 'chevron', onPress: () => router.push('/planner/ai-recommend/plan-5') }}
    >
      {THEMES.map((row, rowIndex) => {
        const y = START_Y + rowIndex * (ROW_H + ROW_GAP);
        return row.map((item, colIndex) => (
          <OptionButton
            key={item}
            label={item}
            selected={draft.themes.includes(item)}
            onPress={() => toggleTheme(item)}
            style={abs(COL_X[colIndex], y, COL_W, ROW_H)}
          />
        ));
      })}
    </AiRecommendModal>
  );
}
