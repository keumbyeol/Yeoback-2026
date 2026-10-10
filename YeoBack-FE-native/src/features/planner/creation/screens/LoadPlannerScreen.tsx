import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ModalCard } from '@/common/components/modal/ModalCard';
import { Colors, FontFamily } from '@/constants/theme';
import { getMyPlanners, type Planner } from '@/api/planner';
import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/** "2026-07-11" -> "2026.07.11" */
const dot = (iso?: string | null) =>
  iso ? iso.replaceAll('-', '.') : '';

const ROW_H = 64;

/** "일정 불러오기" — 내가 만든/참여 중인 플래너 목록에서 골라서 바로 열기. */
export default function LoadPlannerScreen() {
  const router = useRouter();

  const [planners, setPlanners] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await getMyPlanners();

        if (!cancelled) {
          setPlanners(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        if (!cancelled) {
          setPlanners([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const openPlanner = async (id: number) => {
    await setActivePlannerIdImmediate(id);

    router.replace('/planner/schedule/timeline');
  };

  const height = Math.min(
    600,
    140 + Math.max(1, planners.length) * ROW_H,
  );

  return (
    <ModalCard
      width={420}
      height={height}
      onRequestClose={() => router.back()}
    >
      <Text style={[abs(24, 24, 300, 28), styles.title]}>
        일정 불러오기
      </Text>

      <Text style={[abs(24, 58, 340, 20), styles.subtitle]}>
        만들어 둔 여행 중 하나를 골라주세요
      </Text>

      <View
        style={[abs(24, 88, 372, 1), styles.divider]}
      />

      {loading ? (
        <Text
          style={[abs(24, 108, 340, 24), styles.emptyText]}
        >
          불러오는 중...
        </Text>
      ) : planners.length === 0 ? (
        <Text
          style={[abs(24, 108, 340, 24), styles.emptyText]}
        >
          아직 만든 여행이 없어요
        </Text>
      ) : (
        planners.map((p, i) => (
          <Pressable
            key={p.plannerId}
            style={[
              abs(
                24,
                100 + i * ROW_H,
                372,
                ROW_H - 8,
              ),
              styles.row,
            ]}
            onPress={() => openPlanner(p.plannerId)}
          >
            <Text
              style={styles.rowTitle}
              numberOfLines={1}
            >
              {p.title}
            </Text>

            <Text style={styles.rowDate}>
              {dot(p.startDate)} - {dot(p.endDate)}
            </Text>
          </Pressable>
        ))
      )}
    </ModalCard>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: Colors.primary,
  },

  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },

  divider: {
    backgroundColor: Colors.primaryMuted,
  },

  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primaryMuted,
  },

  row: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    justifyContent: 'center' as const,
    paddingHorizontal: 14,
  },

  rowTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },

  rowDate: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.primaryMuted,
    marginTop: 4,
  },
};