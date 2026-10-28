import { Pressable, Text, View } from 'react-native';

import type { ExpenseResponse } from '@/api/settlement';

interface SettlementExpenseListProps {
  expenses: ExpenseResponse[];
  memberNames?: Record<number, string>;
  onAdd?: () => void;
  onPressExpense?: (expense: ExpenseResponse) => void;
}

const formatWon = (amount: number) =>
  `₩ ${amount.toLocaleString('ko-KR')}`;

export function SettlementExpenseList({
  expenses,
  memberNames = {},
  onAdd,
  onPressExpense,
}: SettlementExpenseListProps) {
  return (
    <View className="gap-4 rounded-[14px] bg-white/60 p-6 shadow-card">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="font-pretendard-semibold text-[20px] text-text">
          정산 지출 내역
        </Text>

        {!!onAdd && (
          <Pressable
            onPress={onAdd}
            className="rounded-lg bg-[#EDF3FC] px-3 py-2"
          >
            <Text className="font-pretendard-semibold text-[13px] text-[#547BB9]">
              + 지출 등록
            </Text>
          </Pressable>
        )}
      </View>

      {expenses.length === 0 ? (
        <View className="items-center gap-2 py-8">
          <Text className="font-pretendard text-[15px] text-text-muted">
            아직 정산 지출 내역이 없습니다.
          </Text>

          <Text className="text-center font-pretendard text-[13px] text-text-muted">
            공동경비 지출이나 선결제 내역을 등록해 보세요.
          </Text>
        </View>
      ) : (
        expenses.map((expense, index) => {
          const isGroupFund =
            expense.expenseType === 'GROUP_FUND';

          const completedTransfers =
            expense.transfers.filter(
              (transfer) => transfer.status === 'COMPLETED',
            ).length;

          return (
            <Pressable
              key={expense.expenseId}
              onPress={() => onPressExpense?.(expense)}
              disabled={!onPressExpense}
              className={[
                'gap-3 py-4',
                index > 0 ? 'border-t border-[#E8EDF5]' : '',
              ].join(' ')}
            >
              <View className="flex-row items-start justify-between gap-3">
                <View className="min-w-0 flex-1 gap-2">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <View
                      className={[
                        'rounded-full px-2.5 py-1',
                        isGroupFund
                          ? 'bg-[#EDF3FC]'
                          : 'bg-[#FFF2E9]',
                      ].join(' ')}
                    >
                      <Text
                        className={[
                          'font-pretendard-medium text-[12px]',
                          isGroupFund
                            ? 'text-[#547BB9]'
                            : 'text-[#C17D4E]',
                        ].join(' ')}
                      >
                        {isGroupFund ? '공동경비' : '개인 선결제'}
                      </Text>
                    </View>

                    {!!expense.category && (
                      <Text className="font-pretendard text-[12px] text-text-muted">
                        {expense.category}
                      </Text>
                    )}
                  </View>

                  <Text className="font-pretendard-semibold text-[16px] text-text">
                    {expense.title}
                  </Text>

                  <Text className="font-pretendard text-[13px] text-text-muted">
                    {expense.expenseDate}
                  </Text>
                </View>

                <Text className="font-pretendard-semibold text-[18px] text-text">
                  {formatWon(expense.amount)}
                </Text>
              </View>

              {!isGroupFund && (
                <View className="gap-1">
                  <Text className="font-pretendard text-[13px] text-text-muted">
                    선결제자:{' '}
                    {expense.payerMemberId != null
                      ? memberNames[expense.payerMemberId] ??
                        `멤버 ${expense.payerMemberId}`
                      : '미지정'}
                  </Text>

                  <Text className="font-pretendard text-[13px] text-text-muted">
                    정산 완료 {completedTransfers} /{' '}
                    {expense.transfers.length}건
                  </Text>
                </View>
              )}

              {!!expense.memo && (
                <Text className="font-pretendard text-[13px] text-text-muted">
                  {expense.memo}
                </Text>
              )}
            </Pressable>
          );
        })
      )}
    </View>
  );
}