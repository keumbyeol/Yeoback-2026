import React from 'react';
import { Text, View } from 'react-native';
import type { PlannerActivity } from '@/api/plannerActivity';
import DashboardCard, { Muted } from './DashboardCard';
const actions = { CREATED: '추가', UPDATED: '수정', DELETED: '삭제' } as const;
export default function PlannerActivityCard({ activities }: { activities: PlannerActivity[] }) { return <DashboardCard title="최근 활동" icon="time-outline">{activities.length===0 ? <Muted>아직 기록된 일정 활동이 없어요.</Muted> : <View style={{ gap: 14 }}>{activities.map(a=><View key={a.logId} style={{ gap: 4 }}><Text className="font-pretendard-medium text-sm text-text">{a.userName}님이 ‘{a.targetName || '일정'}’을(를) {actions[a.actionType]}했어요.</Text><Text className="font-pretendard-regular text-xs text-text-muted">{a.createdAt?.replace('T',' ').slice(0,16)}</Text></View>)}</View>}</DashboardCard>; }
