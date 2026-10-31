
import {
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';

import type { Planner } from '@/api/planner';

type Props = {
  trip: Planner;
  onPress: () => void;
};

function toDuration(
  startDate?: string | null,
  endDate?: string | null,
): string {
  if (!startDate || !endDate) {
    return '일정 미정';
  }

  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return '일정 미정';
  }

  const nights = Math.round((end - start) / 86400000);

  return nights <= 0
    ? '당일치기'
    : `${nights}박 ${nights + 1}일`;
}

export function SharedTripCard({
  trip,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${trip.title} 미리보기`}
      className="w-full overflow-hidden rounded-card border border-border bg-white active:opacity-80"
    >
      {/* 대표 이미지 */}
      <View className="h-[180px] w-full bg-background-blue">
        {trip.coverImageUrl ? (
          <Image
            source={{ uri: trip.coverImageUrl }}
            resizeMode="cover"
            className="h-full w-full"
          />
        ) : (
          <View className="h-full items-center justify-center gap-2">
            <Text className="font-pretendard text-sm text-text-muted">
              대표 이미지 없음
            </Text>
          </View>
        )}
      </View>

      {/* 카드 정보 */}
      <View className="gap-3 p-4">
        <View className="flex-row items-center justify-between gap-2">
          <Text
            className="min-w-0 flex-1 font-pretendard-semibold text-xl text-text"
            numberOfLines={1}
          >
            {trip.title}
          </Text>

          <View className="rounded-full bg-primary-lighter px-2.5 py-1">
            <Text className="font-pretendard-medium text-[11px] text-primary-deep">
              공유 여행
            </Text>
          </View>
        </View>

        <Text className="font-pretendard-medium text-sm text-text-secondary">
          {trip.region || '지역 미지정'}
          {' · '}
          {toDuration(trip.startDate, trip.endDate)}
        </Text>

        <View className="flex-row flex-wrap gap-1.5">
          {(trip.themes ?? []).map((theme) => (
            <View
              key={theme}
              className="rounded-full bg-surface-blue px-2.5 py-1"
            >
              <Text className="font-pretendard-medium text-xs text-primary-deep">
                #{theme}
              </Text>
            </View>
          ))}
        </View>

        <View className="flex-row items-center justify-between gap-2">
          <Text
            className="min-w-0 flex-1 font-pretendard text-xs text-text-secondary"
            numberOfLines={1}
          >
            작성자: {trip.ownerNickname || '알 수 없음'}
          </Text>
        </View>

        <View className="mt-1 items-center justify-center rounded-button bg-primary-deep py-3">
          <Text className="font-pretendard-medium text-sm text-white">
            타임라인 미리보기
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
