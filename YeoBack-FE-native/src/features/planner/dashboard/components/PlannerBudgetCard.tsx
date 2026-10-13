
import React, { useMemo } from 'react';

import {
  Pressable,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import type {
  Planner,
  PlannerDetail,
  PlannerExpense,
} from '@/api/planner';

import DashboardCard from './DashboardCard';

type Props = {
  planner: Planner;
  expenses: PlannerExpense[];
  details?: PlannerDetail[];
};

const COLORS = {
  blue: '#428BE8',
  blueLight: '#EDF5FF',
  green: '#35BFA6',
  text: '#253449',
  muted: '#8493A7',
  track: '#EDF2F8',
  border: '#E8EEF5',
};

function parseAmount(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value !== 'string') {
    return 0;
  }

  const parsed = Number(
    value.replace(/[^0-9.-]/g, ''),
  );

  return Number.isFinite(parsed) ? parsed : 0;
}

function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString('ko-KR')}원`;
}

export default function PlannerBudgetCard({
  planner,
  expenses,
  details = [],
}: Props) {
  const router = useRouter();

  const budget = parseAmount(planner.totalBudget);

  const { spent, scheduleSpent, extraSpent } = useMemo(() => {
    const scheduleTotal = details.reduce(
      (sum, item) => sum + parseAmount(item.price),
      0,
    );

    const expenseTotal = expenses.reduce(
      (sum, item) => sum + parseAmount(item.amount),
      0,
    );

    return {
      spent: scheduleTotal + expenseTotal,
      scheduleSpent: scheduleTotal,
      extraSpent: expenseTotal,
    };
  }, [details, expenses]);

  const hasBudget = planner.totalBudget != null && budget > 0;

  const remaining = budget - spent;

  const percentage = hasBudget
    ? Math.round((spent / budget) * 100)
    : 0;

  const progress = hasBudget
    ? Math.min(100, Math.max(0, (spent / budget) * 100))
    : 0;

  const overBudget = hasBudget && remaining < 0;

  return (
    <DashboardCard
      title="예산 현황"
      icon="wallet-outline"
    >
      <View style={{ gap: 18 }}>
        <View className="flex-row items-end justify-between">
          <View style={{ gap: 6 }}>
            <Text className="font-pretendard-regular text-xs text-text-muted">
              현재 예상 지출
            </Text>

            <Text
              className="font-pretendard-bold text-[27px]"
              style={{ color: COLORS.text }}
            >
              {formatWon(spent)}
            </Text>
          </View>

          <View
            className="rounded-full px-3 py-1.5"
            style={{
              backgroundColor: overBudget
                ? '#FFF0EF'
                : COLORS.blueLight,
            }}
          >
            <Text
              className="font-pretendard-semibold text-xs"
              style={{
                color: overBudget ? '#E46A64' : COLORS.blue,
              }}
            >
              {hasBudget ? `${percentage}% 사용` : '예산 미설정'}
            </Text>
          </View>
        </View>

        <View style={{ gap: 9 }}>
          <View
            className="h-[10px] w-full overflow-hidden rounded-full"
            style={{ backgroundColor: COLORS.track }}
          >
            <View
              className="h-full rounded-full"
              style={{
                width: `${progress}%`,
                backgroundColor: overBudget
                  ? '#F47F88'
                  : COLORS.blue,
              }}
            />
          </View>

          <View className="flex-row justify-between">
            <Text className="font-pretendard-regular text-xs text-text-muted">
              총 예산 {hasBudget ? formatWon(budget) : '미설정'}
            </Text>

            <Text
              className="font-pretendard-medium text-xs"
              style={{
                color: overBudget ? '#E46A64' : COLORS.muted,
              }}
            >
              {hasBudget
                ? overBudget
                  ? `${formatWon(Math.abs(remaining))} 초과`
                  : `${formatWon(remaining)} 남음`
                : '예산을 설정해 주세요'}
            </Text>
          </View>
        </View>

        <View
          className="flex-row rounded-xl p-3.5"
          style={{
            backgroundColor: '#F6F9FD',
            gap: 12,
          }}
        >
          <View className="min-w-0 flex-1" style={{ gap: 5 }}>
            <Text className="font-pretendard-regular text-xs text-text-muted">
              일정 예상 비용
            </Text>

            <Text className="font-pretendard-semibold text-base text-text">
              {formatWon(scheduleSpent)}
            </Text>
          </View>

          <View
            style={{
              width: 1,
              backgroundColor: COLORS.border,
            }}
          />

          <View className="min-w-0 flex-1" style={{ gap: 5 }}>
            <Text className="font-pretendard-regular text-xs text-text-muted">
              추가 지출
            </Text>

            <Text className="font-pretendard-semibold text-base text-text">
              {formatWon(extraSpent)}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/planner/budget/budget')}
          className="flex-row items-center justify-center rounded-xl border border-border-light py-3 active:bg-primary-lighter"
          style={{ gap: 6 }}
        >
          <Text className="font-pretendard-medium text-sm text-text-secondary">
            가계부 자세히 보기
          </Text>

          <Ionicons
            name="arrow-forward"
            size={15}
            color="#8493A7"
          />
        </Pressable>
      </View>
    </DashboardCard>
  );
}
