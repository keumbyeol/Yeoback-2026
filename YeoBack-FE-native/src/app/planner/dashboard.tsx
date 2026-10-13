
import React from 'react';

import {
  ActivityIndicator,
  Text,
  View,
} from 'react-native';

import { AppShell } from '@/common/components/layout/AppShell';

import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';

import PlannerDashboardScreen from '@/features/planner/dashboard/screens/PlannerDashboardScreen';

export default function PlannerDashboardPage() {
  const [
    plannerId,
    ,
    plannerIdReady,
  ] = useActivePlannerId();

  return (
    <AppShell
      activeRoute="/planner/dashboard"
      mode="planner"
      flexContent
    >
      {!plannerIdReady ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            size="large"
            color="#6A9DD2"
          />
        </View>
      ) : !plannerId ? (
        <View className="flex-1 items-center justify-center">
          <Text className="font-pretendard-medium text-sm text-text-secondary">
            선택된 플래너가 없어요.
          </Text>
        </View>
      ) : (
        <PlannerDashboardScreen
          plannerId={plannerId}
        />
      )}
    </AppShell>
  );
}
