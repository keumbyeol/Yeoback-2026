import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { AiRecommendModal } from '@/components/planner/AiRecommendModal';
import { RocketOrbitIcon } from '@/components/planner/modalIcons';
import { Colors, FontFamily } from '@/constants/theme';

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
const PROGRESS = 0.6;

/** "AI 추천 생성중" — final step: AI is generating the itinerary, then
 * auto-advances to the finished timeline (no real backend, just a timed
 * hand-off to simulate the AI finishing). */
export default function AiRecommendLoading() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/planner/timeline');
    }, 2600);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <AiRecommendModal currentStep={6} footer={{ type: 'none' }}>
      <View style={abs(291, 210, 64, 64)}>
        <RocketOrbitIcon size={64} />
      </View>

      <View style={[abs(BAR_X, BAR_Y, BAR_W, BAR_H), styles.barTrack]}>
        <View style={[styles.barFill, { width: `${PROGRESS * 100}%` }]}>
          <Text style={styles.barLabel}>{Math.round(PROGRESS * 100)}%</Text>
        </View>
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
  barFill: {
    height: '100%' as const,
    backgroundColor: Colors.primary,
    borderRadius: 999,
    alignItems: 'flex-end' as const,
    justifyContent: 'center' as const,
    paddingRight: 8,
  },
  barLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
    color: Colors.white,
  },
  caption: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
};
