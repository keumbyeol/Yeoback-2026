
import React, { useState } from 'react';
import { useRouter } from 'expo-router';

import { AppShell } from '@/common/components/layout/AppShell';
import { MainDashboardScreen } from '@/features/global/dashboard/screens/MainDashboardScreen';
import NewPlanModal from '@/features/planner/creation/modals/NewPlanModal';

import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

import type { Planner } from '@/api/planner';

export default function DashboardPage() {
  const router = useRouter();

  const [newPlanModalVisible, setNewPlanModalVisible] = useState(false);

  const handleOpenPlanner = async (planner: Planner) => {
    try {
      await setActivePlannerIdImmediate(planner.plannerId);
      router.push('/planner/schedule/timeline');
    } catch (error) {
      console.error('플래너 열기 실패:', error);
    }
  };

  const handleViewAllPlanners = () => {
    router.push('/global/trips');
  };

  const handleCreatePlanner = () => {
    setNewPlanModalVisible(true);
  };

  return (
    <AppShell
      activeRoute="/global/dashboard"
      mode="global"
      flexContent
    >
      <MainDashboardScreen
        onOpenPlanner={(planner) => {
          void handleOpenPlanner(planner);
        }}
        onViewAllPlanners={handleViewAllPlanners}
        onCreatePlanner={handleCreatePlanner}
      />

      <NewPlanModal
        visible={newPlanModalVisible}
        onClose={() => setNewPlanModalVisible(false)}
      />
    </AppShell>
  );
}
