import React from 'react';
import { View } from 'react-native';
import type { PlannerDetail } from '@/api/planner';
import DashboardCard, { Metric, Muted } from './DashboardCard';
export default function PlannerPlacesCard({ details }: { details: PlannerDetail[] }) { const count=(type: string)=>details.filter(d=>d.placeType===type).length; return <DashboardCard title="여행 장소 요약" icon="location-outline"><View className="flex-row" style={{ gap: 8 }}><Metric label="관광지" value={`${count('PLACE')}곳`} /><Metric label="음식점" value={`${count('RESTAURANT')}곳`} /><Metric label="숙소" value={`${count('ACCOMMODATION')}곳`} /></View><Muted>일정에 연결된 장소 유형 기준이에요.</Muted></DashboardCard>; }
