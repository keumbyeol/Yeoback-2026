
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Planner } from '@/api/planner';
import { ChartColors } from '@/constants/chartColors';

type Props = {
  planners: Planner[];
};

const FOOTPRINT_COLORS = [
  ChartColors.blue,
  ChartColors.mint,
  ChartColors.yellow,
  ChartColors.violet,
  ChartColors.sky,
];

function todayString() {
  const d = new Date();

  return `${d.getFullYear()}-${String(
    d.getMonth() + 1,
  ).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export default function TravelFootprintCard({
  planners,
}: Props) {
  const regions = useMemo(() => {
    const today = todayString();

    const unique = [
      ...new Map(
        planners.map((p) => [p.plannerId, p]),
      ).values(),
    ];

    const counts = new Map<string, number>();

    unique
      .filter((p) => p.endDate < today)
      .forEach((p) => {
        const region = p.region?.trim();

        if (region) {
          counts.set(
            region,
            (counts.get(region) ?? 0) + 1,
          );
        }
      });

    return [...counts.entries()]
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort(
        (a, b) =>
          b.count - a.count ||
          a.name.localeCompare(b.name, 'ko'),
      )
      .slice(0, 5);
  }, [planners]);

  const max = Math.max(
    1,
    ...regions.map((item) => item.count),
  );

  return (
    <View
      className="rounded-card border border-border-light bg-surface p-5"
      style={{ gap: 16 }}
    >
      <View className="flex-row items-center justify-between">
        <View style={{ gap: 4 }}>
          <Text className="font-pretendard-semibold text-lg text-text">
            나의 여행 발자취
          </Text>

          <Text className="font-pretendard-regular text-xs text-text-secondary">
            많이 여행한 지역 TOP 5
          </Text>
        </View>

        <View className="rounded-full bg-primary-lighter p-2">
          <Ionicons
            name="map-outline"
            size={20}
            color="#397FC2"
          />
        </View>
      </View>

      {regions.length === 0 ? (
        <Text className="py-5 font-pretendard-regular text-sm text-text-secondary">
          종료된 여행의 지역 기록이 아직 없어요.
        </Text>
      ) : (
        regions.map((item, index) => (
          <View
            key={item.name}
            style={{ gap: 7 }}
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-pretendard-medium text-sm text-text">
                {index + 1}. {item.name}
              </Text>

              <Text className="font-pretendard-regular text-xs text-text-secondary">
                {item.count}회
              </Text>
            </View>

            <View className="h-3 overflow-hidden rounded-full bg-chart-track">
              <View
                className="h-full rounded-full"
                style={{
                  width: `${(item.count / max) * 100}%`,
                  backgroundColor:
                    FOOTPRINT_COLORS[index],
                }}
              />
            </View>
          </View>
        ))
      )}

      <Text className="font-pretendard-regular text-xs text-text-muted">
        종료일이 지난 플래너의 대표 지역을 기준으로 집계해요.
      </Text>
    </View>
  );
}
