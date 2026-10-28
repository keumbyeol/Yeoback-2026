import { Pressable, Text, View } from 'react-native';

import type { GroupResponse } from '@/api/settlement';

interface SettlementGroupCardProps {
  group: GroupResponse | null;
  loading?: boolean;
  onCreate?: () => void;
  onEdit?: () => void;
}

const formatWon = (amount: number) =>
  `₩ ${amount.toLocaleString('ko-KR')}`;

export function SettlementGroupCard({
  group,
  loading = false,
  onCreate,
  onEdit,
}: SettlementGroupCardProps) {
  if (loading) {
    return (
      <View className="rounded-[14px] bg-white/60 p-6 shadow-card">
        <Text className="font-pretendard text-[15px] text-text-muted">
          공동경비를 불러오는 중...
        </Text>
      </View>
    );
  }

  if (!group) {
    return (
      <View className="gap-4 rounded-[14px] bg-white/60 p-6 shadow-card">
        <View className="gap-2">
          <Text className="font-pretendard-semibold text-[21px] text-text">
            공동경비
          </Text>

          <Text className="font-pretendard text-[14px] text-text-muted">
            여행 멤버들과 함께 사용할 경비를 만들어 보세요.
          </Text>
        </View>

        <Pressable
          onPress={onCreate}
          disabled={!onCreate}
          className="items-center rounded-xl bg-[#6C93D6] px-5 py-3.5 active:opacity-80"
        >
          <Text className="font-pretendard-semibold text-[15px] text-white">
            공동경비 만들기
          </Text>
        </Pressable>
      </View>
    );
  }

  const progress =
    group.targetAmount > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (group.collectedAmount / group.targetAmount) * 100,
          ),
        )
      : 0;

  return (
    <View className="gap-5 rounded-[14px] bg-white/60 p-6 shadow-card">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-pretendard-semibold text-[21px] text-text">
            {group.groupName}
          </Text>

          {!!group.description && (
            <Text className="font-pretendard text-[14px] text-text-muted">
              {group.description}
            </Text>
          )}
        </View>

        {!!onEdit && (
          <Pressable
            onPress={onEdit}
            className="rounded-lg bg-[#EDF3FC] px-3 py-2"
          >
            <Text className="font-pretendard-medium text-[13px] text-[#547BB9]">
              수정
            </Text>
          </Pressable>
        )}
      </View>

      <View className="gap-2">
        <View className="flex-row items-end justify-between">
          <Text className="font-pretendard text-[14px] text-text-muted">
            모인 금액
          </Text>

          <Text className="font-pretendard-semibold text-[14px] text-[#6C93D6]">
            {Math.round(progress)}%
          </Text>
        </View>

        <Text className="font-pretendard-bold text-[27px] text-text">
          {formatWon(group.collectedAmount)}
        </Text>

        <View className="h-3 overflow-hidden rounded-full bg-[#E8EDF5]">
          <View
            className="h-full rounded-full bg-[#6C93D6]"
            style={{ width: `${progress}%` }}
          />
        </View>

        <Text className="font-pretendard text-[13px] text-text-muted">
          목표 {formatWon(group.targetAmount)}
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-3">
        <View className="min-w-[130px] flex-1 gap-2 rounded-xl bg-[#F4F7FC] p-4">
          <Text className="font-pretendard text-[13px] text-text-muted">
            사용한 금액
          </Text>

          <Text className="font-pretendard-semibold text-[19px] text-text">
            {formatWon(group.spentAmount)}
          </Text>
        </View>

        <View className="min-w-[130px] flex-1 gap-2 rounded-xl bg-[#EDF3FC] p-4">
          <Text className="font-pretendard text-[13px] text-text-muted">
            현재 잔액
          </Text>

          <Text className="font-pretendard-semibold text-[19px] text-[#547BB9]">
            {formatWon(group.balanceAmount)}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="font-pretendard text-[14px] text-text-muted">
          납부 완료
        </Text>

        <Text className="font-pretendard-semibold text-[14px] text-text">
          {group.completedCount} / {group.memberCount}명
        </Text>
      </View>
    </View>
  );
}