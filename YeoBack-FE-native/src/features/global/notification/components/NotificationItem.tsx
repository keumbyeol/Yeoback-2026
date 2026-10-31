
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import type { Notification } from '@/api/notification';

type NotificationItemProps = {
  notification: Notification;
  onAccept?: (notification: Notification) => void | Promise<void>;
  onReject?: (notification: Notification) => void | Promise<void>;
  onRead?: (notification: Notification) => void | Promise<void>;
};

function formatDate(createdAt: string) {
  const date = new Date(createdAt);
  const now = new Date();

  const diff = now.getTime() - date.getTime();

  const minute = Math.floor(diff / 60000);
  const hour = Math.floor(diff / 3600000);
  const day = Math.floor(diff / 86400000);

  if (minute < 1) return '방금 전';
  if (minute < 60) return `${minute}분 전`;
  if (hour < 24) return `${hour}시간 전`;
  if (day < 7) return `${day}일 전`;

  return `${date.getMonth() + 1}.${date.getDate()}`;
}

export default function NotificationItem({
  notification,
  onAccept,
  onReject,
  onRead,
}: NotificationItemProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < 480;

  const [processing, setProcessing] = useState<
    'accept' | 'reject' | null
  >(null);

  const isSettlementRequest =
    notification.type === 'SETTLEMENT_TRANSFER_REQUEST' ||
    notification.type === 'GROUP_CONTRIBUTION_REQUEST';

  const isRequest =
    notification.type === 'FRIEND_REQUEST' ||
    notification.type === 'PLANNER_INVITATION' ||
    isSettlementRequest;

  const actionStatus =
    notification.actionStatus ??
    (isRequest ? 'PENDING' : 'NONE');

  const isPending = isRequest && actionStatus === 'PENDING';
  const isAccepted = isRequest && actionStatus === 'ACCEPTED';
  const isRejected = isRequest && actionStatus === 'REJECTED';

  const handleAccept = async () => {
    if (!onAccept || processing || !isPending) return;

    try {
      setProcessing('accept');
      await onAccept(notification);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async () => {
    if (!onReject || processing || !isPending) return;

    try {
      setProcessing('reject');
      await onReject(notification);
    } finally {
      setProcessing(null);
    }
  };

  const handlePress = async () => {
    if (notification.read || !onRead) return;

    await onRead(notification);
  };

  return (
    <View
      className={`w-full flex-row border-b border-[#E3EAF4] px-[18px] py-4 ${
        notification.read ? 'bg-white' : 'bg-[#FBFCFF]'
      }`}
    >
      <View className="w-[18px] items-start pt-[6px]">
        <View
          className={`h-[7px] w-[7px] rounded-full border ${
            notification.read
              ? 'border-[#AFC8EC] bg-white'
              : 'border-[#7EA4DF] bg-[#7EA4DF]'
          }`}
        />
      </View>

      <View className="min-w-0 flex-1">
        {/* 알림 내용: 클릭하면 읽음 처리 */}
        <Pressable
          onPress={handlePress}
          accessibilityRole="button"
          className="w-full"
          style={({ pressed }) => ({
            backgroundColor: pressed
              ? '#F6F9FD'
              : notification.read
                ? '#FFFFFF'
                : '#FBFCFF',
          })}
        >
          <View
            className={
              isMobile
                ? 'flex-col gap-1'
                : 'flex-row items-start justify-between gap-[14px]'
            }
          >
            <Text
              className={`min-w-0 flex-1 text-[12px] leading-[19px] ${
                notification.read
                  ? 'font-pretendard-regular text-[#536985]'
                  : 'font-pretendard-semibold text-[#263F63]'
              }`}
            >
              {notification.message}
            </Text>

            <Text
              className={`shrink-0 text-[9px] text-[#9AA9BD] ${
                isMobile ? 'self-start' : 'mt-[2px]'
              }`}
            >
              {formatDate(notification.createdAt)}
            </Text>
          </View>
        </Pressable>

        {/* 요청 대기 상태: 수락 / 거절 */}
        {isPending && (
          <View className="mt-3 flex-row flex-wrap items-center justify-end gap-[7px]">
            <Pressable
              disabled={processing !== null}
              accessibilityRole="button"
              accessibilityLabel={
                isSettlementRequest ? '입금 확인' : '요청 수락'
              }
              onPress={(event) => {
                event.stopPropagation?.();
                void handleAccept();
              }}
              className={`h-[28px] min-w-[54px] items-center justify-center rounded-[6px] border border-[#173C76] bg-white px-[14px] ${
                processing !== null ? 'opacity-[0.55]' : ''
              }`}
              style={({ pressed }) => ({
                backgroundColor: pressed ? '#F0F4FA' : '#FFFFFF',
              })}
            >
              {processing === 'accept' ? (
                <ActivityIndicator size="small" color="#173C76" />
              ) : (
                <Text className="font-pretendard-semibold text-[10px] text-[#173C76]">
                  {isSettlementRequest ? '입금 확인' : '수락'}
                </Text>
              )}
            </Pressable>

            <Pressable
              disabled={processing !== null}
              accessibilityRole="button"
              accessibilityLabel="요청 거절"
              onPress={(event) => {
                event.stopPropagation?.();
                void handleReject();
              }}
              className={`h-[28px] min-w-[54px] items-center justify-center rounded-[6px] border border-[#173C76] bg-[#173C76] px-[14px] ${
                processing !== null ? 'opacity-[0.55]' : ''
              }`}
              style={({ pressed }) => ({
                backgroundColor: pressed ? '#102F61' : '#173C76',
                borderColor: pressed ? '#102F61' : '#173C76',
              })}
            >
              {processing === 'reject' ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="font-pretendard-semibold text-[10px] text-white">
                  거절
                </Text>
              )}
            </Pressable>
          </View>
        )}

        {/* 수락 완료 */}
        {isAccepted && (
          <View className="mt-3 flex-row items-center justify-end">
            <View className="mr-[6px] h-[17px] w-[17px] items-center justify-center rounded-full border border-[#AFC8EC] bg-[#EAF1FB]">
              <Text className="font-pretendard-bold text-[9px] text-[#668DC8]">
                ✓
              </Text>
            </View>

            <Text className="font-pretendard-semibold text-[10px] text-[#6682AA]">
              {isSettlementRequest
                ? '입금 확인 완료'
                : '수락 완료했습니다.'}
            </Text>
          </View>
        )}

        {/* 거절 완료 */}
        {isRejected && (
          <View className="mt-3 flex-row items-center justify-end">
            <View className="mr-[6px] h-[17px] w-[17px] items-center justify-center rounded-full border border-[#CCD5E1] bg-[#F4F6F9]">
              <Text className="mt-[-1px] font-pretendard-semibold text-[11px] text-[#8796AA]">
                ×
              </Text>
            </View>

            <Text className="font-pretendard-medium text-[10px] text-[#8796AA]">
              거절 완료했습니다.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
