import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Planner, PlannerDetail } from '@/api/planner';

type Props = {
  planner: Planner | null;
  details?: PlannerDetail[];
  loading?: boolean;
  onPress?: (planner: Planner) => void;
};

export default function TripPreparationCard({ planner, details, loading = false, onPress }: Props) {
  const counts = useMemo(() => {
    const items = details ?? [];
    return [
      { label: '관광지', count: items.filter(item => item.placeType === 'PLACE').length, icon: 'camera-outline' as const },
      { label: '맛집', count: items.filter(item => item.placeType === 'RESTAURANT').length, icon: 'restaurant-outline' as const },
      { label: '숙소', count: items.filter(item => item.placeType === 'ACCOMMODATION').length, icon: 'bed-outline' as const },
      { label: '직접 추가한 일정', count: items.filter(item => item.placeType == null).length, icon: 'create-outline' as const },
    ];
  }, [details]);

  return (
    <View className="rounded-card border border-border-light bg-surface p-5" style={{ gap: 16 }}>
      <Text className="font-pretendard-semibold text-lg text-text">여행 준비 현황</Text>
      {!planner ? (
        <Text className="py-5 font-pretendard-regular text-sm text-text-secondary">예정된 여행을 만들면 준비 현황을 확인할 수 있어요.</Text>
      ) : (
        <>
          <View className="rounded-card bg-primary-lighter p-4" style={{ gap: 5 }}>
            <Text className="font-pretendard-semibold text-base text-text" numberOfLines={1}>{planner.title}</Text>
            <Text className="font-pretendard-regular text-xs text-text-secondary">{planner.startDate} ~ {planner.endDate}</Text>
          </View>
          {loading || !details ? (
            <Text className="font-pretendard-regular text-sm text-text-secondary">{loading ? '일정 정보를 불러오는 중...' : '일정 정보를 아직 불러오지 않았어요.'}</Text>
          ) : (
            <View style={{ gap: 13 }}>
              {counts.map(item => (
                <View key={item.label} className="flex-row items-center" style={{ gap: 12 }}>
                  <View className="h-9 w-9 items-center justify-center rounded-lg bg-background-blue"><Ionicons name={item.icon} size={18} color="#397FC2" /></View>
                  <Text className="flex-1 font-pretendard-medium text-sm text-text-secondary">{item.label}</Text>
                  <Text className="font-pretendard-semibold text-base text-text">{item.count}곳</Text>
                </View>
              ))}
              <Text className="font-pretendard-regular text-xs text-text-muted">등록된 일정 수이며 예약 완료 여부는 아니에요.</Text>
            </View>
          )}
          <Pressable onPress={() => onPress?.(planner)} className="flex-row items-center justify-center rounded-button bg-primary-lighter px-4 py-3" accessibilityRole="button">
            <Text className="font-pretendard-semibold text-sm text-primary-dark">플래너에서 준비하기</Text>
            <Ionicons name="arrow-forward" size={16} color="#397FC2" style={{ marginLeft: 6 }} />
          </Pressable>
        </>
      )}
    </View>
  );
}
