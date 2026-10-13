import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Planner } from '@/api/planner';

type Props = { planner: Planner | null; onPress?: (planner: Planner) => void };

function localToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export default function UpcomingTripCard({ planner, onPress }: Props) {
  const daysLeft = planner
    ? Math.max(0, Math.round((parseDate(planner.startDate).getTime() - localToday().getTime()) / 86400000))
    : null;

  return (
    <View className="rounded-card border border-border-light bg-surface p-5" style={{ gap: 14 }}>
      <View className="flex-row items-center justify-between">
        <Text className="font-pretendard-semibold text-lg text-text">다가오는 여행</Text>
        <Ionicons name="airplane-outline" size={20} color="#397FC2" />
      </View>
      {!planner ? (
        <View className="rounded-card bg-background-soft p-5">
          <Text className="font-pretendard-regular text-text-secondary">예정된 여행이 아직 없어요.</Text>
        </View>
      ) : (
        <Pressable
          onPress={() => onPress?.(planner)}
          className="overflow-hidden rounded-card border border-border-light"
          accessibilityRole="button"
          style={{ opacity: 1 }}
        >
          {planner.coverImageUrl ? (
            <Image source={{ uri: planner.coverImageUrl }} className="h-40 w-full" resizeMode="cover" />
          ) : (
            <View className="h-40 items-center justify-center bg-primary-lighter">
              <Ionicons name="image-outline" size={42} color="#6A9DD2" />
            </View>
          )}
          <View className="p-4" style={{ gap: 7 }}>
            <View className="flex-row items-center justify-between" style={{ gap: 8 }}>
              <Text className="flex-1 font-pretendard-semibold text-lg text-text" numberOfLines={1}>{planner.title}</Text>
              <View className="rounded-full bg-primary-lighter px-3 py-1">
                <Text className="font-pretendard-semibold text-primary-dark">D-{daysLeft}</Text>
              </View>
            </View>
            <Text className="font-pretendard-regular text-sm text-text-secondary">{planner.startDate} ~ {planner.endDate}</Text>
            {planner.region ? <Text className="font-pretendard-medium text-sm text-primary-dark">{planner.region}</Text> : null}
            <Text className="font-pretendard-medium text-sm text-primary-dark">플래너 보러 가기 →</Text>
          </View>
        </Pressable>
      )}
    </View>
  );
}
