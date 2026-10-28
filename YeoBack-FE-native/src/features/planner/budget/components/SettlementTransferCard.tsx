import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from 'react-native';

import type { TransferResponse } from '@/api/settlement';

// =============================================================================
// 타입
// =============================================================================

type TransferTab = 'OUTGOING' | 'INCOMING';

interface SettlementTransferCardProps {
  // 내가 송금해야 하는 내역
  outgoingTransfers: TransferResponse[];

  // 내가 송금받아야 하는 내역
  incomingTransfers: TransferResponse[];

  // 미완료 송금 총액
  pendingOutgoingAmount: number;

  // 미완료 수취 총액
  pendingIncomingAmount: number;

  // 멤버 이름
  memberNames?: Record<number, string>;

  // 지출 이름
  expenseNames?: Record<number, string>;

  // 토스 송금
  onTransfer?: (
    transfer: TransferResponse,
  ) => Promise<void> | void;

  // 입금 확인
  onConfirm?: (
    transfer: TransferResponse,
  ) => Promise<void> | void;

  // 입금 확인 취소
  onCancel?: (
    transfer: TransferResponse,
  ) => Promise<void> | void;

  loading?: boolean;
}

// =============================================================================
// 유틸
// =============================================================================

const formatWon = (value: number) =>
  `₩ ${value.toLocaleString('ko-KR')}`;

const STATUS_LABEL: Record<
  TransferResponse['status'],
  string
> = {
  PENDING: '정산 대기',
  COMPLETED: '정산 완료',
};

// =============================================================================
// 컴포넌트
// =============================================================================

export function SettlementTransferCard({
  outgoingTransfers,
  incomingTransfers,
  pendingOutgoingAmount,
  pendingIncomingAmount,
  memberNames = {},
  expenseNames = {},
  onTransfer,
  onConfirm,
  onCancel,
  loading = false,
}: SettlementTransferCardProps) {
  const [activeTab, setActiveTab] =
    useState<TransferTab>('OUTGOING');

  const [processingTransferId, setProcessingTransferId] =
    useState<number | null>(null);

  const [error, setError] = useState('');

  // ---------------------------------------------------------------------------
  // 현재 탭의 정산 내역
  // ---------------------------------------------------------------------------

  const transfers =
    activeTab === 'OUTGOING'
      ? outgoingTransfers
      : incomingTransfers;

  // ---------------------------------------------------------------------------
  // 버튼 동작
  // ---------------------------------------------------------------------------

  const handleAction = async (
    transfer: TransferResponse,
    action: 'TRANSFER' | 'CONFIRM' | 'CANCEL',
  ) => {
    if (processingTransferId !== null) {
      return;
    }

    setError('');
    setProcessingTransferId(transfer.transferId);

    try {
      if (action === 'TRANSFER') {
        await onTransfer?.(transfer);
      }

      if (action === 'CONFIRM') {
        await onConfirm?.(transfer);
      }

      if (action === 'CANCEL') {
        await onCancel?.(transfer);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : '정산 처리 중 오류가 발생했습니다.',
      );
    } finally {
      setProcessingTransferId(null);
    }
  };

  // ---------------------------------------------------------------------------
  // 렌더링
  // ---------------------------------------------------------------------------

  return (
    <View className="gap-5 rounded-[14px] bg-white/60 p-6 shadow-card">

      {/* ===================================================== */}
      {/* 제목 */}
      {/* ===================================================== */}

      <View className="gap-1">
        <Text className="font-pretendard-semibold text-[21px] text-text">
          내 정산 현황
        </Text>

        <Text className="font-pretendard text-[13px] text-text-muted">
          선결제 비용 중 내가 보내거나 받아야 할 금액이에요.
        </Text>
      </View>

      {/* ===================================================== */}
      {/* 송금 / 수취 금액 요약 */}
      {/* ===================================================== */}

      <View className="flex-row flex-wrap gap-3">

        {/* 보낼 금액 */}
        <View className="min-w-[130px] flex-1 gap-2 rounded-xl bg-[#FFF4F1] p-4">
          <Text className="font-pretendard text-[13px] text-text-muted">
            보내야 할 금액
          </Text>

          <Text className="font-pretendard-bold text-[21px] text-[#C97A68]">
            {formatWon(pendingOutgoingAmount)}
          </Text>
        </View>

        {/* 받을 금액 */}
        <View className="min-w-[130px] flex-1 gap-2 rounded-xl bg-[#EDF3FC] p-4">
          <Text className="font-pretendard text-[13px] text-text-muted">
            받아야 할 금액
          </Text>

          <Text className="font-pretendard-bold text-[21px] text-[#547BB9]">
            {formatWon(pendingIncomingAmount)}
          </Text>
        </View>

      </View>

      {/* ===================================================== */}
      {/* 탭 */}
      {/* ===================================================== */}

      <View className="flex-row rounded-xl bg-[#F1F4F8] p-1">

        {/* 보낼 내역 */}
        <Pressable
          onPress={() => {
            setActiveTab('OUTGOING');
            setError('');
          }}
          className={[
            'flex-1 items-center rounded-lg py-3',
            activeTab === 'OUTGOING'
              ? 'bg-white'
              : '',
          ].join(' ')}
        >
          <Text
            className={[
              'font-pretendard-semibold text-[14px]',
              activeTab === 'OUTGOING'
                ? 'text-[#547BB9]'
                : 'text-text-muted',
            ].join(' ')}
          >
            보낼 내역 ({outgoingTransfers.length})
          </Text>
        </Pressable>

        {/* 받을 내역 */}
        <Pressable
          onPress={() => {
            setActiveTab('INCOMING');
            setError('');
          }}
          className={[
            'flex-1 items-center rounded-lg py-3',
            activeTab === 'INCOMING'
              ? 'bg-white'
              : '',
          ].join(' ')}
        >
          <Text
            className={[
              'font-pretendard-semibold text-[14px]',
              activeTab === 'INCOMING'
                ? 'text-[#547BB9]'
                : 'text-text-muted',
            ].join(' ')}
          >
            받을 내역 ({incomingTransfers.length})
          </Text>
        </Pressable>

      </View>

      {/* ===================================================== */}
      {/* 로딩 / 빈 내역 / 정산 목록 */}
      {/* ===================================================== */}

      {loading ? (
        <View className="items-center gap-3 py-10">
          <ActivityIndicator
            size="small"
            color="#6C93D6"
          />

          <Text className="font-pretendard text-[14px] text-text-muted">
            정산 내역을 불러오는 중...
          </Text>
        </View>
      ) : transfers.length === 0 ? (
        <View className="items-center gap-2 py-10">
          <Text className="font-pretendard-medium text-[15px] text-text-muted">
            {activeTab === 'OUTGOING'
              ? '보낼 정산 내역이 없습니다.'
              : '받을 정산 내역이 없습니다.'}
          </Text>

          <Text className="font-pretendard text-[13px] text-text-muted">
            선결제 내역이 등록되면 이곳에 표시됩니다.
          </Text>
        </View>
      ) : (
        <View>
          {transfers.map((transfer, index) => {
            const isCompleted =
              transfer.status === 'COMPLETED';

            const isProcessing =
              processingTransferId === transfer.transferId;

            const isOutgoing =
              activeTab === 'OUTGOING';

            const otherMemberId = isOutgoing
              ? transfer.receiverMemberId
              : transfer.senderMemberId;

            const otherMemberName =
              memberNames[otherMemberId] ??
              `멤버 ${otherMemberId}`;

            const expenseName =
              expenseNames[transfer.expenseId] ??
              `지출 #${transfer.expenseId}`;

            const actionDisabled =
              isProcessing ||
              processingTransferId !== null;

            return (
              <View
                key={transfer.transferId}
                className={[
                  'gap-3 py-4',
                  index > 0
                    ? 'border-t border-[#E8EDF5]'
                    : '',
                ].join(' ')}
              >

                {/* 지출명 / 상태 */}
                <View className="flex-row items-start justify-between gap-3">

                  <View className="min-w-0 flex-1 gap-1">
                    <Text className="font-pretendard-semibold text-[16px] text-text">
                      {expenseName}
                    </Text>

                    <Text className="font-pretendard text-[13px] text-text-muted">
                      {isOutgoing
                        ? `받는 사람: ${otherMemberName}`
                        : `보낸 사람: ${otherMemberName}`}
                    </Text>
                  </View>

                  <View
                    className={[
                      'rounded-full px-3 py-1.5',
                      isCompleted
                        ? 'bg-[#E8F5EE]'
                        : 'bg-[#FFF4E5]',
                    ].join(' ')}
                  >
                    <Text
                      className={[
                        'font-pretendard-medium text-[12px]',
                        isCompleted
                          ? 'text-[#32835B]'
                          : 'text-[#B77A22]',
                      ].join(' ')}
                    >
                      {STATUS_LABEL[transfer.status]}
                    </Text>
                  </View>

                </View>

                {/* 금액 */}
                <View className="flex-row items-center justify-between">

                  <Text className="font-pretendard text-[13px] text-text-muted">
                    {isOutgoing
                      ? '송금 금액'
                      : '수취 금액'}
                  </Text>

                  <Text
                    className={[
                      'font-pretendard-semibold text-[18px]',
                      isCompleted
                        ? 'text-text-muted'
                        : isOutgoing
                          ? 'text-[#C97A68]'
                          : 'text-[#547BB9]',
                    ].join(' ')}
                  >
                    {formatWon(transfer.amount)}
                  </Text>

                </View>

                {/* 완료 일시 */}
                {isCompleted && transfer.confirmedAt && (
                  <Text className="font-pretendard text-[12px] text-text-muted">
                    확인 일시:{' '}
                    {transfer.confirmedAt
                      .replace('T', ' ')
                      .slice(0, 16)}
                  </Text>
                )}

                {/* ================================================= */}
                {/* 버튼 */}
                {/* ================================================= */}

                <View className="flex-row flex-wrap justify-end gap-2">

                  {/* 토스 송금 버튼 - 디자인 변경 */}
                  {isOutgoing &&
                    !isCompleted &&
                    !!onTransfer && (
                      <Pressable
                        onPress={() =>
                          void handleAction(
                            transfer,
                            'TRANSFER',
                          )
                        }
                        disabled={actionDisabled}
                        accessibilityRole="button"
                        accessibilityLabel={`${expenseName} 토스 송금`}
                        className={[
                          'min-w-[140px] flex-row items-center justify-center gap-2',
                          'rounded-xl border border-[#D5E3F3] bg-[#F1F6FD]',
                          'px-5 py-3.5 active:opacity-80',
                          actionDisabled ? 'opacity-60' : '',
                        ].join(' ')}
                      >
                        {isProcessing ? (
                          <>
                            <ActivityIndicator
                              size="small"
                              color="#426DAE"
                            />

                            <Text className="font-pretendard-semibold text-[13px] text-[#426DAE]">
                              연결 중...
                            </Text>
                          </>
                        ) : (
                          <>
                            <Text className="font-pretendard-semibold text-[13px] text-[#173C76]">
                              토스로 송금하기
                            </Text>

                            <Text className="font-pretendard-medium text-[15px] text-[#5275A4]">
                              ↗
                            </Text>
                          </>
                        )}
                      </Pressable>
                    )}

                  {/* 입금 확인 */}
                  {!isOutgoing &&
                    !isCompleted &&
                    !!onConfirm && (
                      <Pressable
                        onPress={() =>
                          void handleAction(
                            transfer,
                            'CONFIRM',
                          )
                        }
                        disabled={actionDisabled}
                        className={[
                          'min-w-[110px] items-center rounded-lg',
                          'bg-[#6C93D6] px-4 py-2.5',
                          actionDisabled ? 'opacity-60' : '',
                        ].join(' ')}
                      >
                        {isProcessing ? (
                          <ActivityIndicator
                            size="small"
                            color="#FFFFFF"
                          />
                        ) : (
                          <Text className="font-pretendard-semibold text-[13px] text-white">
                            입금 확인
                          </Text>
                        )}
                      </Pressable>
                    )}

                  {/* 확인 취소 */}
                  {!isOutgoing &&
                    isCompleted &&
                    !!onCancel && (
                      <Pressable
                        onPress={() =>
                          void handleAction(
                            transfer,
                            'CANCEL',
                          )
                        }
                        disabled={actionDisabled}
                        className={[
                          'min-w-[110px] items-center rounded-lg',
                          'border border-[#DCE5F0] bg-white',
                          'px-4 py-2.5',
                          actionDisabled ? 'opacity-60' : '',
                        ].join(' ')}
                      >
                        {isProcessing ? (
                          <ActivityIndicator
                            size="small"
                            color="#6C93D6"
                          />
                        ) : (
                          <Text className="font-pretendard-medium text-[13px] text-[#547BB9]">
                            확인 취소
                          </Text>
                        )}
                      </Pressable>
                    )}

                </View>

              </View>
            );
          })}
        </View>
      )}

      {/* ===================================================== */}
      {/* 오류 메시지 */}
      {/* ===================================================== */}

      {!!error && (
        <View className="rounded-xl bg-[#FFF1F1] px-4 py-3">
          <Text className="font-pretendard text-[13px] text-[#C25A5A]">
            {error}
          </Text>
        </View>
      )}

      {/* ===================================================== */}
      {/* 안내 문구 */}
      {/* ===================================================== */}

      <View className="rounded-xl bg-[#F4F7FC] px-4 py-3">
        <Text className="font-pretendard text-[12px] leading-5 text-text-muted">
          토스 송금 화면을 열어도 정산이 자동으로 완료되지는 않습니다.
          실제 입금이 확인된 후 수취인이 완료 처리해야 합니다.
        </Text>
      </View>

    </View>
  );
}