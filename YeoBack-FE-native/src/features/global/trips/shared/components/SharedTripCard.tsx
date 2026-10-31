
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

function getDuration(
  startDate?: string | null,
  endDate?: string | null,
) {
  if (!startDate || !endDate) return '일정 미정';

  const start = Date.parse(
    `${startDate.slice(0, 10)}T00:00:00Z`,
  );
  const end = Date.parse(
    `${endDate.slice(0, 10)}T00:00:00Z`,
  );

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return '일정 미정';
  }

  const nights = Math.max(
    0,
    Math.round((end - start) / 86400000),
  );

  return nights === 0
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
      accessibilityLabel={`${trip.title} 여행 미리보기`}
      className="w-full overflow-hidden rounded-card border border-border bg-white active:opacity-80"
    >
      {trip.coverImageUrl ? (
        <Image
          source={{ uri: trip.coverImageUrl }}
          resizeMode="cover"
          className="h-44 w-full"
        />
      ) : (
        <View className="h-44 items-center justify-center bg-primary-lighter">
          <Text className="font-nanum text-[36px] text-primary-dark">
            여백
          </Text>
        </View>
      )}

      <View className="gap-3 p-5">
        <View className="flex-row items-start justify-between gap-2">
          <Text
            className="min-w-0 flex-1 font-pretendard-semibold text-lg text-text"
            numberOfLines={2}
          >
            {trip.title}
          </Text>

          <View className="rounded-full bg-primary-lighter px-2.5 py-1">
            <Text className="font-pretendard-medium text-[11px] text-primary-dark">
              공유
            </Text>
          </View>
        </View>

        <Text className="font-pretendard text-sm text-text-secondary">
          {trip.region || '지역 미정'}
          {' · '}
          {getDuration(trip.startDate, trip.endDate)}
        </Text>

        {!!trip.themes?.length && (
          <View className="flex-row flex-wrap gap-1.5">
            {trip.themes.map((theme) => (
              <View
                key={theme}
                className="rounded-full bg-surface-blue px-2.5 py-1"
              >
                <Text className="font-pretendard-medium text-xs text-primary-dark">
                  #{theme}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text className="font-pretendard text-xs text-text-muted">
          {trip.ownerNickname || '알 수 없는 작성자'}님
        </Text>

        <View className="mt-1 items-center justify-center rounded-button bg-primary py-3">
          <Text className="font-pretendard-medium text-sm text-white">
            타임라인 미리보기
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default SharedTripCard;
