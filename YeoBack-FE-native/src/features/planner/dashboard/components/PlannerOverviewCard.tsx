
import React from 'react';

import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';

import type { Planner } from '@/api/planner';

import DashboardCard, {
  Muted,
} from './DashboardCard';

function dayDiff(date: string) {
  const now = new Date();

  const today = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const [y, m, d] = date.split('-').map(Number);

  return Math.round(
    (Date.UTC(y, m - 1, d) - today) / 86400000,
  );
}

export default function PlannerOverviewCard({
  planner,
}: {
  planner: Planner;
}) {
  const router = useRouter();

  const diff = planner.startDate
    ? dayDiff(planner.startDate)
    : null;

  const dday =
    diff === null || !Number.isFinite(diff)
      ? '-'
      : diff > 0
        ? `D-${diff}`
        : diff === 0
          ? 'D-DAY'
          : '여행 시작일 지남';

  const handlePress = () => {
    router.push('/planner/schedule/timeline');
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${planner.title} 플래너로 이동`}
      className="rounded-card active:opacity-80"
    >
      <DashboardCard
        title="여행 개요"
        icon="airplane-outline"
      >
        {planner.coverImageUrl ? (
          <Image
            source={{
              uri: planner.coverImageUrl,
            }}
            style={{
              width: '100%',
              height: 180,
              borderRadius: 12,
            }}
            resizeMode="cover"
          />
        ) : null}

        <View style={{ gap: 7 }}>
          <Text className="font-pretendard-bold text-2xl text-text">
            {planner.title}
          </Text>

          <Muted>
            {planner.region || '여행지 미설정'}
          </Muted>

          <Muted>
            {planner.startDate} ~ {planner.endDate}
          </Muted>

          <Text className="font-pretendard-semibold text-base text-primary-dark">
            {dday}
          </Text>
        </View>
      </DashboardCard>
    </Pressable>
  );
}
