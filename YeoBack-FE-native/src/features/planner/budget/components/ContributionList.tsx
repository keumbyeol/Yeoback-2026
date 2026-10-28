import { Pressable, Text, View } from 'react-native';

import type { ContributionResponse } from '@/api/settlement';

interface ContributionListProps {
  contributions: ContributionResponse[];
  managerMemberId: number;
  currentMemberId?: number | null;
  memberNames?: Record<number, string>;
  onConfirm?: (contribution: ContributionResponse) => void;
  onCancel?: (contribution: ContributionResponse) => void;
  onTransfer?: (contribution: ContributionResponse) => void;
}

const formatWon = (amount: number) =>
  `₩ ${amount.toLocaleString('ko-KR')}`;

const STATUS_LABEL: Record<ContributionResponse['status'], string> = {
  PENDING: '미납부',
  PARTIAL: '일부 납부',
  COMPLETED: '납부 완료',
};

export function ContributionList({
  contributions,
  managerMemberId,
  currentMemberId,
  memberNames = {},
  onConfirm,
  onCancel,
  onTransfer,
}: ContributionListProps) {
  const isManager =
    currentMemberId != null &&
    currentMemberId === managerMemberId;

  return (
    <View className="gap-4 rounded-[14px] bg-white/60 p-6 shadow-card">
      <Text className="font-pretendard-semibold text-[20px] text-text">
        공동경비 납부 현황
      </Text>

      {contributions.length === 0 ? (
        <Text className="py-5 text-center font-pretendard text-[14px] text-text-muted">
          납부 내역이 없습니다.
        </Text>
      ) : (
        contributions.map((item, index) => {
          const remaining = Math.max(
            0,
            item.requiredAmount - item.paidAmount,
          );

          const isCompleted = item.status === 'COMPLETED';

          const isMyContribution =
            currentMemberId != null &&
            currentMemberId === item.memberId;

          const canTransfer =
            isMyContribution &&
            !isManager &&
            remaining > 0 &&
            !!onTransfer;

          return (
            <View
              key={item.contributionId}
              className={[
                'gap-3 py-3',
                index > 0 ? 'border-t border-[#E8EDF5]' : '',
              ].join(' ')}
            >
              <View className="flex-row items-center justify-between gap-3">
                <View className="min-w-0 flex-1 gap-1">
                  <Text className="font-pretendard-semibold text-[15px] text-text">
                    {memberNames[item.memberId] ??
                      `멤버 ${item.memberId}`}
                    {isMyContribution ? ' (나)' : ''}
                  </Text>

                  <Text className="font-pretendard text-[13px] text-text-muted">
                    분담금 {formatWon(item.requiredAmount)}
                  </Text>
                </View>

                <View
                  className={[
                    'rounded-full px-3 py-1.5',
                    isCompleted
                      ? 'bg-[#E8F5EE]'
                      : item.status === 'PARTIAL'
                        ? 'bg-[#FFF4E5]'
                        : 'bg-[#F1F3F6]',
                  ].join(' ')}
                >
                  <Text
                    className={[
                      'font-pretendard-medium text-[12px]',
                      isCompleted
                        ? 'text-[#32835B]'
                        : item.status === 'PARTIAL'
                          ? 'text-[#B77A22]'
                          : 'text-text-muted',
                    ].join(' ')}
                  >
                    {STATUS_LABEL[item.status]}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center justify-between">
                <Text className="font-pretendard text-[13px] text-text-muted">
                  확인된 입금액
                </Text>

                <Text className="font-pretendard-medium text-[14px] text-text">
                  {formatWon(item.paidAmount)}
                </Text>
              </View>

              {!isCompleted && (
                <View className="flex-row items-center justify-between">
                  <Text className="font-pretendard text-[13px] text-text-muted">
                    남은 금액
                  </Text>

                  <Text className="font-pretendard-semibold text-[14px] text-[#547BB9]">
                    {formatWon(remaining)}
                  </Text>
                </View>
              )}

              {(canTransfer || isManager) && (
                <View className="flex-row flex-wrap justify-end gap-2">
                  {canTransfer && (
                    <Pressable
                      onPress={() => onTransfer?.(item)}
                      className="rounded-lg bg-[#0064FF] px-4 py-2.5"
                    >
                      <Text className="font-pretendard-medium text-[13px] text-white">
                        토스로 송금
                      </Text>
                    </Pressable>
                  )}

                  {isManager && !isCompleted && !!onConfirm && (
                    <Pressable
                      onPress={() => onConfirm(item)}
                      className="rounded-lg bg-[#6C93D6] px-4 py-2.5"
                    >
                      <Text className="font-pretendard-medium text-[13px] text-white">
                        입금 확인
                      </Text>
                    </Pressable>
                  )}

                  {isManager &&
                    item.paidAmount > 0 &&
                    !!onCancel && (
                      <Pressable
                        onPress={() => onCancel(item)}
                        className="rounded-lg border border-[#DCE5F0] px-4 py-2.5"
                      >
                        <Text className="font-pretendard-medium text-[13px] text-text">
                          확인 취소
                        </Text>
                      </Pressable>
                    )}
                </View>
              )}
            </View>
          );
        })
      )}
    </View>
  );
}