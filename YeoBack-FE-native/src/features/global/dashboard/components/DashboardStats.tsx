
import React, { useMemo, useState } from 'react';
import {
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';

import DashboardStartCard from './DashboardStartCard';

import type { Planner } from '@/api/planner';

type DashboardStatsProps = {
  planners: Planner[];
  sharedTripCount: number;
};

const CARD_GAP = 16;

function getTodayString() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function DashboardStats({
  planners,
  sharedTripCount,
}: DashboardStatsProps) {
  const { width: windowWidth } = useWindowDimensions();

  const [containerWidth, setContainerWidth] = useState(0);

  const availableWidth =
    containerWidth > 0 ? containerWidth : windowWidth;

  const columns =
    availableWidth >= 1000
      ? 4
      : availableWidth >= 520
        ? 2
        : 1;

  const cardWidth =
    containerWidth > 0
      ? (containerWidth - (columns - 1) * CARD_GAP) / columns
      : undefined;

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;

    setContainerWidth((previousWidth) =>
      Math.abs(previousWidth - nextWidth) > 1
        ? nextWidth
        : previousWidth,
    );
  };

  const stats = useMemo(() => {
    const uniquePlanners = Array.from(
      new Map(
        planners.map((planner) => [
          planner.plannerId,
          planner,
        ]),
      ).values(),
    );

    const budgets = uniquePlanners
      .map((planner) => planner.totalBudget)
      .filter(
        (budget): budget is number =>
          typeof budget === 'number' &&
          Number.isFinite(budget),
      );

    const averageBudget =
      budgets.length > 0
        ? Math.round(
            budgets.reduce(
              (sum, budget) => sum + budget,
              0,
            ) / budgets.length,
          )
        : null;

    const today = getTodayString();

    const visitedRegions = new Set(
      uniquePlanners
        .filter((planner) => planner.endDate < today)
        .map((planner) => planner.region?.trim())
        .filter(
          (region): region is string =>
            Boolean(region),
        ),
    );

    return {
      totalTrips: uniquePlanners.length,
      averageBudget,
      visitedRegionCount: visitedRegions.size,
    };
  }, [planners]);

  const cards = [
    {
      title: '전체 플래너',
      value: `${stats.totalTrips}개`,
      description: '내가 만든 여행과 참여한 여행',
      icon: 'briefcase-outline' as const,
    },
    {
      title: '함께하는 여행',
      value: `${sharedTripCount}개`,
      description: '일행과 함께하는 플래너',
      icon: 'people-outline' as const,
    },
    {
      title: '평균 여행 예산',
      value:
        stats.averageBudget === null
          ? '미설정'
          : `₩${stats.averageBudget.toLocaleString('ko-KR')}`,
      description: '예산이 설정된 플래너 기준',
      icon: 'wallet-outline' as const,
    },
    {
      title: '방문한 지역',
      value: `${stats.visitedRegionCount}곳`,
      description: '종료된 여행의 대표 지역 기준',
      icon: 'location-outline' as const,
    },
  ];

  return (
    <View
      className="w-full flex-row flex-wrap"
      onLayout={handleLayout}
      style={{
        gap: CARD_GAP,
      }}
    >
      {cards.map((card) => (
        <View
          key={card.title}
          style={{
            width: cardWidth ?? '100%',
          }}
        >
          <DashboardStartCard
            title={card.title}
            value={card.value}
            description={card.description}
            icon={card.icon}
          />
        </View>
      ))}
    </View>
  );
}
