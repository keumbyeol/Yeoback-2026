import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Text } from 'react-native';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { OptionButton } from '@/components/planner/OptionButton';
import { Colors, FontFamily } from '@/constants/theme';
import { useAiRecommendDraft } from '@/lib/planner/aiRecommendDraft';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const ROW_X = 90;
const ROW_W = 463;
const ROW_H = 34;
const ROW_GAP = 12;
const START_Y = 216;

const ITEMS: { label: string; sublabel: string; badge?: string }[] = [
  { label: '휴식', sublabel: '숙소,요양스 중심' },
  { label: '산책', sublabel: '카페, 동네 중심' },
  { label: '보통', sublabel: '관광과 힐링의 조화', badge: 'Best!!' },
  { label: '관광', sublabel: '주요 명소 위주' },
  { label: '정복', sublabel: '아침부터 밤까지 알차게' },
];

/** Step 5/6 — "여행 강도": how packed/active the itinerary pace should be. */
export default function AiRecommendPlan5() {
  const router = useRouter();
  const [draft, setDraft] = useAiRecommendDraft();
  const selected = draft.travelIntensity;

  return (
    <AiRecommendModal
      currentStep={5}
      footer={{ type: 'chevron', onPress: () => router.push('/planner/ai-recommend/plan-6') }}
    >
      {ITEMS.map((item, index) => {
        const y = START_Y + index * (ROW_H + ROW_GAP);
        return (
          <Fragment key={item.label}>
            {item.badge && (
              <Text style={[abs(ROW_X, y - 16, 80, 14), styles.badge]}>{item.badge}</Text>
            )}
            <OptionButton
              label={item.label}
              sublabel={item.sublabel}
              selected={selected === item.label}
              onPress={() => setDraft((d) => ({ ...d, travelIntensity: item.label }))}
              style={abs(ROW_X, y, ROW_W, ROW_H)}
            />
          </Fragment>
        );
      })}
    </AiRecommendModal>
  );
}

const styles = {
  badge: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: Colors.primary,
  },
};
