import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { AppShell } from '@/common/components/layout/AppShell';
import NotificationItem from '@/features/global/notification/components/NotificationItem';

import {
  type Notification,
  getNotifications,
  readNotification,
  acceptSettlementNotification,
  rejectSettlementNotification,
  isSettlementRequestNotification,
} from '@/api/notification';

import {
  acceptFriendRequest,
  rejectFriendRequest,
} from '@/api/friends';

import {
  acceptPlannerInvitation,
  rejectPlannerInvitation,
} from '@/api/companion';

import {
  addNotificationListener,
  type WebSocketNotification,
} from '@/services/websocket';

export default function NotificationScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTranslateY = useRef(new Animated.Value(-8)).current;
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }

      setToastMessage(message);
      toastOpacity.setValue(0);
      toastTranslateY.setValue(-8);

      Animated.parallel([
        Animated.timing(toastOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(toastTranslateY, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();

      toastTimerRef.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(toastOpacity, {
            toValue: 0,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.timing(toastTranslateY, {
            toValue: -5,
            duration: 180,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setToastMessage('');
        });
      }, 2500);
    },
    [toastOpacity, toastTranslateY],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadNotifications = useCallback(async () => {
    setLoading(true);

    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (error: any) {
      console.error('알림 조회 실패:', error);

      const message = error?.response?.data?.message;

      showToast(
        message ?? '알림을 불러오지 못했습니다.',
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const removeListener = addNotificationListener(
      (socketNotification: WebSocketNotification) => {
        console.log(
          '[NotificationPage] 실시간 알림 반영:',
          socketNotification,
        );

        const newNotification =
          socketNotification as Notification;

        setNotifications((previous) => {
          const exists = previous.some(
            (item) =>
              item.notificationId === newNotification.notificationId,
          );

          if (exists) {
            return previous.map((item) =>
              item.notificationId === newNotification.notificationId
                ? newNotification
                : item,
            );
          }

          return [newNotification, ...previous];
        });
      },
    );

    return () => {
      removeListener();
    };
  }, []);

  const handleRead = async (notification: Notification) => {
    if (notification.read) return;

    try {
      const updated = await readNotification(
        notification.notificationId,
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item.notificationId === notification.notificationId
            ? updated
            : item,
        ),
      );
    } catch (error: any) {
      console.error('알림 읽음 처리 실패:', error);

      const message = error?.response?.data?.message;

      showToast(
        message ?? '알림 처리 중 오류가 발생했습니다.',
      );
    }
  };

  const handleAccept = async (notification: Notification) => {
    if (notification.referenceId == null) {
      showToast('요청 정보를 찾을 수 없습니다.');
      return;
    }

    try {
      if (notification.type === 'FRIEND_REQUEST') {
        await acceptFriendRequest(notification.referenceId);
        await loadNotifications();
        showToast('친구 요청을 수락했습니다.');
        return;
      }

      if (notification.type === 'PLANNER_INVITATION') {
        await acceptPlannerInvitation(notification.referenceId);
        await loadNotifications();
        showToast('플래너 초대를 수락했습니다.');
        return;
      }

      if (isSettlementRequestNotification(notification)) {
        await acceptSettlementNotification(notification.notificationId);
        await loadNotifications();
        showToast('입금을 확인했습니다.');
        return;
      }

      showToast('수락할 수 없는 알림입니다.');
    } catch (error: any) {
      console.error('알림 요청 수락 실패:', error);

      const message = error?.response?.data?.message;

      showToast(
        message ?? '요청을 수락하는 중 오류가 발생했습니다.',
      );
    }
  };

  const handleReject = async (notification: Notification) => {
    if (notification.referenceId == null) {
      showToast('요청 정보를 찾을 수 없습니다.');
      return;
    }

    try {
      if (notification.type === 'FRIEND_REQUEST') {
        await rejectFriendRequest(notification.referenceId);
        await loadNotifications();
        showToast('친구 요청을 거절했습니다.');
        return;
      }

      if (notification.type === 'PLANNER_INVITATION') {
        await rejectPlannerInvitation(notification.referenceId);
        await loadNotifications();
        showToast('플래너 초대를 거절했습니다.');
        return;
      }

      if (isSettlementRequestNotification(notification)) {
        await rejectSettlementNotification(notification.notificationId);
        await loadNotifications();
        showToast('송금 요청을 거절했습니다.');
        return;
      }

      showToast('거절할 수 없는 알림입니다.');
    } catch (error: any) {
      console.error('알림 요청 거절 실패:', error);

      const message = error?.response?.data?.message;

      showToast(
        message ?? '요청을 거절하는 중 오류가 발생했습니다.',
      );
    }
  };

  return (
    <AppShell
      activeRoute="/global/account/notification"
      mode="global"
      flexContent
    >
      <View className="relative min-h-0 min-w-0 flex-1">
        {toastMessage !== '' && (
          <Animated.View
            pointerEvents="none"
            className="absolute top-[18px] z-50 max-w-[400px] flex-row items-center justify-center self-center rounded-[10px] border border-primary-light bg-[#F5F8FE] px-[15px] py-2.5 shadow-panel"
            style={{
              minWidth: 240,
              maxWidth: '90%',
              opacity: toastOpacity,
              transform: [{ translateY: toastTranslateY }],
              elevation: 20,
            }}
          >
            <View className="mr-2 h-5 w-5 items-center justify-center rounded-full bg-primary-light">
              <Text className="font-pretendard-bold text-[11px] text-white">
                ✓
              </Text>
            </View>

            <Text
              className="shrink font-pretendard-semibold text-[11px] text-text"
              numberOfLines={2}
            >
              {toastMessage}
            </Text>
          </Animated.View>
        )}

        <View className="min-h-[92px] flex-row flex-wrap items-center justify-between gap-3 px-5 pt-2.5 tablet:px-[34px]">
          <View className="min-w-0 shrink gap-1.5">
            <Text className="font-pretendard-bold text-[22px] text-text">
              알림
            </Text>

            <Text className="font-pretendard text-[11px] text-text-secondary">
              친구 요청과 플래너 초대, 정산 소식을 확인해 보세요.
            </Text>
          </View>
        </View>

        <View className="mx-5 h-px bg-border tablet:mx-[34px]" />

        {loading ? (
          <View className="min-h-0 flex-1 items-center justify-center px-[30px] pb-[60px]">
            <ActivityIndicator size="small" color="#6A9DD2" />

            <Text className="mt-3 font-pretendard text-[11px] text-text-muted">
              알림을 불러오는 중입니다.
            </Text>
          </View>
        ) : notifications.length === 0 ? (
          <View className="min-h-0 flex-1 items-center justify-center px-[30px] pb-[60px]">
            <View className="h-11 w-11 items-center justify-center rounded-full border border-primary-light bg-primary-lighter">
              <Text className="font-pretendard-bold text-[16px] text-primary">
                ✓
              </Text>
            </View>

            <Text className="mt-[15px] font-pretendard-bold text-[14px] text-text">
              새로운 알림이 없습니다.
            </Text>

            <Text className="mt-[7px] text-center font-pretendard text-[10px] leading-[17px] text-text-muted">
              친구 요청이나 플래너 초대, 정산 알림이 오면
              {'\n'}
              이곳에서 확인할 수 있어요.
            </Text>
          </View>
        ) : (
          <ScrollView
            className="min-h-0 flex-1"
            contentContainerStyle={{
              width: '100%',
              maxWidth: 1000,
              alignSelf: 'center',
              paddingHorizontal: 34,
              paddingTop: 22,
              paddingBottom: 44,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View className="w-full overflow-hidden rounded-button border border-border bg-surface">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.notificationId}
                  notification={notification}
                  onAccept={handleAccept}
                  onReject={handleReject}
                  onRead={handleRead}
                />
              ))}
            </View>
          </ScrollView>
        )}
      </View>
    </AppShell>
  );
}