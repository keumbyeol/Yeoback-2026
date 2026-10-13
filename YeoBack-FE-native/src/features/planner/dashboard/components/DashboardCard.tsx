import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
export default function DashboardCard({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  return <View className="rounded-card border border-border-light bg-surface p-5" style={{ gap: 18 }}>
    <View className="flex-row items-center justify-between gap-3"><Text className="min-w-0 flex-1 font-pretendard-semibold text-lg text-text">{title}</Text><View className="h-9 w-9 items-center justify-center rounded-lg bg-primary-lighter"><Ionicons name={icon} size={19} color="#397FC2" /></View></View>
    {children}
  </View>;
}
export function Muted({ children }: { children: ReactNode }) { return <Text className="font-pretendard-regular text-sm text-text-secondary">{children}</Text>; }
export function Metric({ label, value }: { label: string; value: string }) { return <View style={{ gap: 5, flex: 1 }}><Text className="font-pretendard-regular text-xs text-text-muted">{label}</Text><Text className="font-pretendard-semibold text-xl text-text">{value}</Text></View>; }
