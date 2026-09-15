import {
  useEffect,
} from 'react';

import {
  useAuth,
} from '@/lib/auth/AuthContext';

import {
  connectNotificationSocket,
  disconnectNotificationSocket,
  type WebSocketNotification,
} from '@/services/websocket';


export default function WebSocketManager() {

  const {
    isLoading,
    isAuthenticated,
    user,
  } = useAuth();


  useEffect(
    () => {

      // =========================================================
      // Auth 정보 확인 중
      // =========================================================

      if (
        isLoading
      ) {

        return;
      }


      // =========================================================
      // 로그인 안 된 상태
      // =========================================================

      if (
        !isAuthenticated ||
        !user
      ) {

        void disconnectNotificationSocket();

        return;
      }


      // =========================================================
      // 로그인 상태
      // =========================================================

      console.log(
        '[WebSocketManager] 연결 시작:',
        user.email,
      );


      void connectNotificationSocket(
        (
          notification: WebSocketNotification,
        ) => {

          /*
           * 현재는 WebSocket 테스트 단계.
           *
           * 다음 단계에서
           * NotificationContext 등에 연결해서
           *
           * - Header 알림 뱃지
           * - 알림 목록
           *
           * 을 실시간 갱신한다.
           */
          console.log(
            '[WebSocketManager] 실시간 알림:',
            notification,
          );
        },
      );


      // =========================================================
      // Cleanup
      // =========================================================

      return () => {

        console.log(
          '[WebSocketManager] 연결 정리:',
          user.email,
        );


        void disconnectNotificationSocket();
      };

    },
    [
      isLoading,
      isAuthenticated,
      user?.email,
    ],
  );


  return null;
}