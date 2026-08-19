import { useRouter } from 'expo-router';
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

const COL_X = [24, 227, 430];
const COL_W = 189;
const ROW_H = 30;
const ROW_GAP = 10;
const LABEL_H = 16;
const LABEL_GAP = 8;
const SECTION_GAP = 16;

const SECTIONS: { label: string; rows: string[][] }[] = [
  { label: '수도권 / 강원', rows: [['서울', '인천', '수원'], ['강릉', '속초', '평창']] },
  { label: '충청 / 경상', rows: [['대전', '부산', '경주']] },
  { label: '전라 / 제주', rows: [['전주', '여수', '순천'], ['제주', '서귀포', '통영']] },
];

/** Step 1/6 — "장소": pick a Korea destination region/city. */
export default function AiRecommendPlan1() {
  const router = useRouter();
  const [draft, setDraft] = useAiRecommendDraft();
  const selected = draft.place;

  const nodes: React.ReactNode[] = [];
  let cursorY = 148;
  SECTIONS.forEach((section) => {
    nodes.push(
      <Text key={`label-${section.label}`} style={[abs(24, cursorY, 300, LABEL_H), styles.sectionLabel]}>
        {section.label}
      </Text>,
    );
    cursorY += LABEL_H + LABEL_GAP;
    section.rows.forEach((row) => {
      row.forEach((item, colIndex) => {
        nodes.push(
          <OptionButton
            key={item}
            label={item}
            selected={selected === item}
            onPress={() => setDraft((d) => ({ ...d, place: item }))}
            style={abs(COL_X[colIndex], cursorY, COL_W, ROW_H)}
          />,
        );
      });
      cursorY += ROW_H + ROW_GAP;
    });
    cursorY += SECTION_GAP - ROW_GAP;
  });

  return (
    <AiRecommendModal
      currentStep={1}
      footer={{ type: 'chevron', onPress: () => router.push('/planner/ai-recommend/plan-2') }}
    >
      {nodes}
    </AiRecommendModal>
  );
}

const styles = {
  sectionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.primary,
  },
};
