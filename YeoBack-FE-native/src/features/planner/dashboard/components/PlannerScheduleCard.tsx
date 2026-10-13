import React from 'react';
import { Text, View } from 'react-native';
import type { Planner, PlannerDetail } from '@/api/planner';
import DashboardCard, { Metric, Muted } from './DashboardCard';
export default function PlannerScheduleCard({ planner, details }: { planner: Planner; details: PlannerDetail[] }) {
  const a = new Date(`${planner.startDate}T00:00:00`), b = new Date(`${planner.endDate}T00:00:00`);
  const days = Number.isFinite(a.getTime()) && Number.isFinite(b.getTime()) ? Math.max(0, Math.round((b.getTime()-a.getTime())/86400000)+1) : 0;
  const byDay = new Map<number, number>(); details.forEach(d => byDay.set(d.dayNumber, (byDay.get(d.dayNumber) || 0)+1));
  return <DashboardCard title="일정 현황" icon="calendar-outline"><View className="flex-row" style={{ gap: 16 }}><Metric label="전체 일정" value={`${details.length}개`} /><Metric label="여행 기간" value={`${days}일`} /></View>{details.length === 0 ? <Muted>아직 등록된 일정이 없어요.</Muted> : <View style={{ gap: 9 }}>{[...byDay.entries()].sort((a,b)=>a[0]-b[0]).map(([day,count]) => <View key={day} className="flex-row justify-between"><Text className="font-pretendard-medium text-sm text-text-secondary">{day}일 차</Text><Text className="font-pretendard-semibold text-sm text-text">{count}개 일정</Text></View>)}</View>}</DashboardCard>;
}
