
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Planner } from '@/api/planner';
import { CHART_PALETTE } from '@/constants/chartColors';

type PreferenceType = 'theme' | 'companion';

type Props = {
  title: string;
  planners: Planner[];
  type: PreferenceType;
  loading?: boolean;
};

type PreferenceItem = {
  label: string;
  count: number;
  color: string;
};

function normalizeLabel(value: string) {
  return value.trim().replace(/^#/, '');
}

function getPreferenceItems(
  planners: Planner[],
  type: PreferenceType,
): PreferenceItem[] {
  const counts = new Map<string, number>();

  planners.forEach((planner) => {
    const values =
      type === 'theme'
        ? Array.isArray(planner.themes)
          ? planner.themes
          : []
        : planner.companionType
          ? [planner.companionType]
          : [];

    const uniqueValues = new Set(
      values
        .filter((value): value is string => typeof value === 'string')
        .map(normalizeLabel)
        .filter(Boolean),
    );

    uniqueValues.forEach((value) => {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    });
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'))
    .map(([label, count], index) => ({
      label,
      count,
      color: CHART_PALETTE[index % CHART_PALETTE.length],
    }));
}

export default function TravelPreferenceCard({
  title,
  planners,
  type,
  loading = false,
}: Props) {
  const items = useMemo(
    () => getPreferenceItems(planners, type),
    [planners, type],
  );

  const maxCount = Math.max(
    1,
    ...items.map((item) => item.count),
  );

  const totalCount = items.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const iconName =
    type === 'theme'
      ? 'color-palette-outline'
      : 'people-outline';

  return (
    <View
      className="rounded-card border border-border-light bg-surface p-5"
      style={{ gap: 18 }}
    >
      <View className="flex-row items-center justify-between gap-3">
        <Text
          className="min-w-0 flex-1 font-pretendard-semibold text-lg text-text"
          numberOfLines={2}
        >
          {title}
        </Text>

        <View className="h-9 w-9 items-center justify-center rounded-lg bg-primary-lighter">
          <Ionicons
            name={iconName}
            size={19}
            color="#397FC2"
          />
        </View>
      </View>

      {loading ? (
        <Text className="py-5 font-pretendard-regular text-sm text-text-secondary">
          여행 통계를 불러오는 중...
        </Text>
      ) : items.length === 0 ? (
        <View className="items-center justify-center py-6">
          <Ionicons
            name={
              type === 'theme'
                ? 'leaf-outline'
                : 'people-outline'
            }
            size={27}
            color="#A5B7D4"
          />

          <Text className="mt-3 text-center font-pretendard-medium text-sm text-text-secondary">
            {type === 'theme'
              ? '아직 선택한 여행 테마가 없어요.'
              : '아직 선택한 일행 유형이 없어요.'}
          </Text>

          <Text className="mt-1 text-center font-pretendard-regular text-xs text-text-muted">
            여행을 등록하면 취향 통계가 표시돼요.
          </Text>
        </View>
      ) : (
        <>
          <View style={{ gap: 16 }}>
            {items.map((item) => {
              const percentage =
                (item.count / maxCount) * 100;

              return (
                <View
                  key={item.label}
                  style={{ gap: 7 }}
                >
                  <View className="flex-row items-center justify-between gap-3">
                    <Text
                      numberOfLines={1}
                      className="min-w-0 flex-1 font-pretendard-medium text-sm text-text-secondary"
                    >
                      {item.label}
                    </Text>

                    <Text className="font-pretendard-semibold text-sm text-text">
                      {item.count}회
                    </Text>
                  </View>

                  <View className="h-[9px] w-full overflow-hidden rounded-full bg-chart-track">
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          <View className="border-t border-border-light pt-3">
            <Text className="font-pretendard-regular text-xs text-text-muted">
              {type === 'theme'
                ? `총 ${totalCount}회 선택 · 한 여행에서 여러 테마를 선택할 수 있어요.`
                : `총 ${totalCount}개 여행의 일행 유형을 집계했어요.`}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}
