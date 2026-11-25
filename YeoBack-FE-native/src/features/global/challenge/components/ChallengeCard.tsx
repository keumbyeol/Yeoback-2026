import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import {
  Camera,
  ChevronRight,
  MapPinned,
} from 'lucide-react-native';

export type ChallengeCardData = {
  challengeId: number;
  title: string;
  description?: string | null;
  coverImageUrl?: string | null;
  challengeType?: string | null;
  targetCount: number;
  revealedCount: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
};

type ChallengeCardProps = {
  challenge: ChallengeCardData;
  onPress: (challengeId: number) => void;
};

const STATUS_LABEL: Record<ChallengeCardData['status'], string> = {
  NOT_STARTED: '시작 전',
  IN_PROGRESS: '진행 중',
  COMPLETED: '완료',
};

export function ChallengeCard({
  challenge,
  onPress,
}: ChallengeCardProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [challenge.coverImageUrl]);

  const isPhotoChecklist =
    challenge.challengeType === 'PHOTO_CHECKLIST';

  const total = Math.max(0, challenge.targetCount);

  // 사진 인증형에서는 승인된 항목 수,
  // 지도형에서는 공개 완료된 지역 수로 사용합니다.
  const revealed = Math.min(
    Math.max(0, challenge.revealedCount),
    total
  );

  const progress =
    total > 0
      ? Math.round((revealed / total) * 100)
      : 0;

  const hasCover =
    Boolean(challenge.coverImageUrl?.trim()) &&
    !imageError;

  const progressLabel = isPhotoChecklist
    ? '인증 완료'
    : '공개한 지역';

  const defaultDescription = isPhotoChecklist
    ? '여행지에서 사진을 촬영하고 인증해 보세요.'
    : '여행한 지역을 하나씩 채워보세요.';

  return (
    <Pressable
      onPress={() => onPress(challenge.challengeId)}
      accessibilityRole="button"
      accessibilityLabel={`${challenge.title} 챌린지 상세 보기`}
      className="w-full overflow-hidden rounded-card border border-border bg-white shadow-card"
    >
      <View className="relative h-[180px] w-full overflow-hidden bg-background-blue">
        {hasCover ? (
          <Image
            source={{ uri: challenge.coverImageUrl! }}
            resizeMode="cover"
            onError={() => setImageError(true)}
            className="h-full w-full"
          />
        ) : (
          <View className="h-full w-full items-center justify-center bg-background-blue">
            <View className="h-[76px] w-[76px] items-center justify-center rounded-full bg-white/70">
              {isPhotoChecklist ? (
                <Camera
                  size={36}
                  color="#6A9DD2"
                  strokeWidth={1.5}
                />
              ) : (
                <MapPinned
                  size={36}
                  color="#6A9DD2"
                  strokeWidth={1.5}
                />
              )}
            </View>

            <Text className="mt-3 font-pretendard-medium text-[13px] text-primary-dark">
              YEOBAEK CHALLENGE
            </Text>
          </View>
        )}

        <View className="absolute right-3 top-3 rounded-full bg-white px-3 py-1.5">
          <Text
            className={
              challenge.status === 'COMPLETED'
                ? 'font-pretendard-semibold text-[12px] text-success'
                : challenge.status === 'IN_PROGRESS'
                  ? 'font-pretendard-semibold text-[12px] text-primary-deep'
                  : 'font-pretendard-medium text-[12px] text-text-secondary'
            }
          >
            {STATUS_LABEL[challenge.status]}
          </Text>
        </View>
      </View>

      <View className="gap-4 px-4 py-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1 gap-1.5">
            <Text
              className="font-pretendard-semibold text-[18px] text-text"
              numberOfLines={1}
            >
              {challenge.title}
            </Text>

            <Text
              className="font-pretendard text-[13px] leading-[20px] text-text-secondary"
              numberOfLines={2}
            >
              {challenge.description?.trim() ||
                defaultDescription}
            </Text>
          </View>

          <View className="mt-1">
            <ChevronRight
              size={20}
              color="#8A9AAB"
              strokeWidth={1.8}
            />
          </View>
        </View>

        <View className="gap-2">
          <View className="flex-row items-center justify-between">
            <Text className="font-pretendard-medium text-[12px] text-text-secondary">
              {progressLabel} {revealed} / {total}
            </Text>

            <Text className="font-pretendard-semibold text-[13px] text-primary-deep">
              {progress}%
            </Text>
          </View>

          <View className="h-[7px] w-full overflow-hidden rounded-full bg-chart-track">
            <View
              className="h-full rounded-full bg-primary"
              style={{ width: `${progress}%` }}
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default ChallengeCard;