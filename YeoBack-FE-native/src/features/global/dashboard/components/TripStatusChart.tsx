
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { Planner } from '@/api/planner';
import { ChartColors } from '@/constants/chartColors';

type Props = {
  planners: Planner[];
};

const SIZE = 180;
const RADIUS = 66;
const STROKE = 19;

const CIRCUMFERENCE =
  2 * Math.PI * RADIUS;

const COLORS = [
  ChartColors.blue,
  ChartColors.mint,
  ChartColors.coral,
];

function todayString() {
  const d = new Date();

  return `${d.getFullYear()}-${String(
    d.getMonth() + 1,
  ).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export default function TripStatusChart({
  planners,
}: Props) {
  const data = useMemo(() => {
    const today = todayString();

    const unique = [
      ...new Map(
        planners.map((p) => [
          p.plannerId,
          p,
        ]),
      ).values(),
    ];

    return [
      {
        label: '예정',
        count: unique.filter(
          (p) => p.startDate > today,
        ).length,
      },
      {
        label: '진행 중',
        count: unique.filter(
          (p) =>
            p.startDate <= today &&
            p.endDate >= today,
        ).length,
      },
      {
        label: '완료',
        count: unique.filter(
          (p) => p.endDate < today,
        ).length,
      },
    ];
  }, [planners]);

  const total = data.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  let offset = 0;

  return (
    <View
      className="rounded-card border border-border-light bg-surface p-5"
      style={{ gap: 14 }}
    >
      <Text className="font-pretendard-semibold text-lg text-text">
        여행 진행 현황
      </Text>

      <View
        className="flex-row flex-wrap items-center justify-center"
        style={{ gap: 20 }}
      >
        <View
          style={{
            width: SIZE,
            height: SIZE,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
          >
            <Circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={ChartColors.track}
              strokeWidth={STROKE}
            />

            {total > 0 &&
              data.map((item, index) => {
                const length =
                  (item.count / total) *
                  CIRCUMFERENCE;

                const currentOffset = offset;

                offset += length;

                if (item.count === 0) {
                  return null;
                }

                return (
                  <Circle
                    key={item.label}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    fill="none"
                    stroke={COLORS[index]}
                    strokeWidth={STROKE}
                    strokeDasharray={`${length} ${
                      CIRCUMFERENCE - length
                    }`}
                    strokeDashoffset={
                      -currentOffset
                    }
                    transform={`rotate(-90 ${
                      SIZE / 2
                    } ${SIZE / 2})`}
                  />
                );
              })}
          </Svg>

          <View className="absolute items-center">
            <Text className="font-pretendard-bold text-3xl text-text">
              {total}
            </Text>

            <Text className="font-pretendard-regular text-xs text-text-secondary">
              전체 여행
            </Text>
          </View>
        </View>

        <View
          style={{
            minWidth: 110,
            gap: 12,
          }}
        >
          {data.map((item, index) => (
            <View
              key={item.label}
              className="flex-row items-center"
              style={{ gap: 8 }}
            >
              <View
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: COLORS[index],
                }}
              />

              <Text className="flex-1 font-pretendard-regular text-sm text-text-secondary">
                {item.label}
              </Text>

              <Text className="font-pretendard-semibold text-sm text-text">
                {item.count}개
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Text className="font-pretendard-regular text-xs text-text-muted">
        여행 시작일과 종료일을 기준으로 분류해요.
      </Text>
    </View>
  );
}
