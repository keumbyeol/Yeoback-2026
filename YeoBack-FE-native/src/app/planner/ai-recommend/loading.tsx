import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { RocketOrbitIcon } from '@/components/planner/modalIcons';
import { Colors, FontFamily } from '@/constants/theme';
import { generateAiPlan } from '@/lib/api/aiPlan';
import { addDetail, createPlanner } from '@/lib/api/planner';
import { durationLabelToDays, useAiRecommendDraft } from '@/lib/planner/aiRecommendDraft';
import { setActivePlannerIdImmediate } from '@/lib/planner/activePlanner';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const BAR_X = 100;
const BAR_Y = 296;
const BAR_W = 443;
const BAR_H = 12;

function formatIsoDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** "AI 추천 생성중" — 실제로 /api/travel/ai-plan을 호출해서 받은 결과로 플래너를 만들고
 * 일정을 채운 뒤 타임라인으로 이동함. 파이썬 AI 서버가 안 떠있으면 에러 화면을 보여줌. */
export default function AiRecommendLoading() {
  const router = useRouter();
  const [draft] = useAiRecommendDraft();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const days = durationLabelToDays(draft.duration);
        const response = await generateAiPlan({
          place: draft.place ?? '',
          duration: days,
          companions: draft.companions ?? '',
          themes: draft.themes,
          travelIntensity: draft.travelIntensity ?? '',
          budget: draft.budget ?? '상관없음',
        });

        if (cancelled) return;

        if (response.status === 'error' || !response.recommendedDetails) {
          setError('AI가 일정을 만들지 못했어요. 다시 시도해 주세요.');
          return;
        }

        const startDate = formatIsoDate(new Date());
        const endDate = formatIsoDate(addDays(new Date(), Math.max(0, days - 1)));
        const planner = await createPlanner({
          title: `${response.place || draft.place || '새로운'} 여행`,
          startDate,
          endDate,
          shared: false,
        });

        for (const item of response.recommendedDetails) {
          try {
            await addDetail(planner.plannerId, {
              placeType: item.placeType,
              placeId: item.placeId,
              dayNumber: item.dayNumber,
              travelOrder: item.travelOrder,
              memo: item.memo || undefined,
            });
          } catch (e) {
            // 항목 하나 실패해도 나머지는 계속 진행
          }
        }

        await setActivePlannerIdImmediate(planner.plannerId);
        if (!cancelled) router.replace('/planner/timeline');
      } catch (e) {
        if (!cancelled) setError('AI가 일정을 만들지 못했어요. 다시 시도해 주세요.');
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <AiRecommendModal currentStep={6} footer={{ type: 'none' }}>
        <Text style={[abs(0, 250, 643, 24), styles.caption]}>{error}</Text>
        <Pressable
          style={[abs(271, 300, 100, 36), styles.retryButton]}
          onPress={() => router.replace('/planner/ai-recommend/plan-6')}
        >
          <Text style={styles.retryButtonText}>다시 시도</Text>
        </Pressable>
      </AiRecommendModal>
    );
  }

  return (
    <AiRecommendModal currentStep={6} footer={{ type: 'none' }}>
      <View style={abs(291, 210, 64, 64)}>
        <RocketOrbitIcon size={64} />
      </View>

      <View style={[abs(BAR_X, BAR_Y, BAR_W, BAR_H), styles.barTrack]}>
        <View style={styles.barFillIndeterminate} />
      </View>

      <Text style={[abs(0, BAR_Y + 32, 643, 22), styles.caption]}>여백을 여행으로 채우는 중입니다.</Text>
    </AiRecommendModal>
  );
}

const styles = {
  barTrack: {
    backgroundColor: Colors.placeholder,
    borderRadius: 999,
    overflow: 'hidden' as const,
  },
  barFillIndeterminate: {
    height: '100%' as const,
    width: '60%' as const,
    backgroundColor: Colors.primary,
    borderRadius: 999,
  },
  caption: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  retryButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
};
