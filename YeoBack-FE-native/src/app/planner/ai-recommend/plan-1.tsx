import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { OptionButton } from '@/components/planner/OptionButton';
import { Colors, FontFamily } from '@/constants/theme';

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
  { label: '동부 / 북부', rows: [['도쿄', '삿포로', '센다이'], ['하코다테', '아오모리', '가마쿠라']] },
  { label: '간사이 / 중부', rows: [['오사카', '교토', '나고야']] },
  { label: '큐슈', rows: [['후쿠오카', '유후인', '벳푸'], ['나가사키', '가고시마', '기타큐슈']] },
];

/** Step 1/6 — "장소": pick a Japan destination region/city. */
export default function AiRecommendPlan1() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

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
            onPress={() => setSelected(item)}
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
