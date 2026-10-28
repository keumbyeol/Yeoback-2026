import React from 'react';
import { Text, View } from 'react-native';
import type { PlannerActivity } from '@/api/plannerActivity';
import DashboardCard, { Muted } from './DashboardCard';

const actions = { CREATED: '추가', UPDATED: '수정', DELETED: '삭제' } as const;
type ActivityAction = keyof typeof actions;

function getActivityMessage(activity: PlannerActivity): string {
  const action = actions[activity.actionType as ActivityAction] ?? '변경';
  const userName = activity.userName || '사용자';
  const targetName = activity.targetName || '이름 없음';

  switch (activity.targetType) {
    case 'GROUP_FUND':
      return `${userName}님이 공동경비 ‘${targetName}’을(를) ${action}했어요.`;
    case 'PERSONAL_ADVANCE':
      return `${userName}님이 선결제 ‘${targetName}’을(를) ${action}했어요.`;
    case 'SCHEDULE':
      return `${userName}님이 ‘${targetName}’을(를) ${action}했어요.`;
    default:
      return `${userName}님이 ‘${targetName}’을(를) ${action}했어요.`;
  }
}

export default function PlannerActivityCard({ activities }: { activities: PlannerActivity[] }) {
  return (
    <DashboardCard title="최근 활동" icon="time-outline">
      {activities.length === 0 ? (
        <Muted>아직 기록된 활동이 없어요.</Muted>
      ) : (
        <View style={{ gap: 14 }}>
          {activities.map((activity) => (
            <View key={activity.logId} style={{ gap: 4 }}>
              <Text className="font-pretendard-medium text-sm text-text">
                {getActivityMessage(activity)}
              </Text>
              <Text className="font-pretendard-regular text-xs text-text-muted">
                {activity.createdAt?.replace('T', ' ').slice(0, 16)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </DashboardCard>
  );
}
