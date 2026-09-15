import {
  Client,
  type IMessage,
  type StompSubscription,
} from '@stomp/stompjs';

import { tokenStorage } from '@/lib/auth/tokenStorage';


// =============================================================================
// Types
// =============================================================================

export type WebSocketNotification = {
  notificationId: number;
  type:
    | 'FRIEND_REQUEST'
    | 'FRIEND_ACCEPTED'
    | 'PLANNER_INVITATION'
    | 'PLANNER_INVITATION_ACCEPTED';
  message: string;
  referenceId: number | null;
  actionStatus:
    | 'NONE'
    | 'PENDING'
    | 'ACCEPTED'
    | 'REJECTED';
  read: boolean;
  createdAt: string;
};


export type PlannerPresenceUser = {
  userId: number;
  nickname: string;
  profileImage: string | null;
};


export type PlannerChangeType =
  | 'DETAIL_CHANGED'
  | 'NOTE_CHANGED';


export type PlannerChangeEvent = {
  type: PlannerChangeType;
  plannerId: number;
  detailId?: number | null;
  actorEmail?: string | null;
};


// =============================================================================
// Listener types
// =============================================================================

type NotificationListener =
  (
    notification: WebSocketNotification,
  ) => void;


type PlannerPresenceListener =
  (
    users: PlannerPresenceUser[],
  ) => void;


type PlannerChangeListener =
  (
    event: PlannerChangeEvent,
  ) => void;


// =============================================================================
// State
// =============================================================================

let stompClient:
  Client | null =
    null;


let isConnecting =
  false;


let connectionVersion =
  0;


// 알림 listener

const notificationListeners =
  new Set<NotificationListener>();


// presence listener

const plannerPresenceListeners =
  new Map<
    number,
    Set<PlannerPresenceListener>
  >();


// planner change listener

const plannerChangeListeners =
  new Map<
    number,
    Set<PlannerChangeListener>
  >();


// 현재 들어가 있는 planner

const joinedPlannerIds =
  new Set<number>();


// subscription

const plannerPresenceSubscriptions =
  new Map<
    number,
    StompSubscription
  >();


const plannerChangeSubscriptions =
  new Map<
    number,
    StompSubscription
  >();


// 마지막 presence 상태 캐시
// listener가 broadcast 이후 등록돼도 바로 화면에 보여주기 위함

const latestPlannerPresence =
  new Map<
    number,
    PlannerPresenceUser[]
  >();


// =============================================================================
// URL
// =============================================================================

function getWebSocketUrl() {

  const apiBaseUrl =
    process.env
      .EXPO_PUBLIC_API_BASE_URL;


  if (
    !apiBaseUrl
  ) {

    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL이 설정되지 않았습니다.',
    );
  }


  const normalized =
    apiBaseUrl.replace(
      /\/$/,
      '',
    );


  if (
    normalized.startsWith(
      'https://',
    )
  ) {

    return normalized.replace(
      'https://',
      'wss://',
    ) + '/ws';
  }


  if (
    normalized.startsWith(
      'http://',
    )
  ) {

    return normalized.replace(
      'http://',
      'ws://',
    ) + '/ws';
  }


  throw new Error(
    '올바르지 않은 API URL입니다.',
  );
}


// =============================================================================
// Notification
// =============================================================================

function emitNotification(
  notification:
    WebSocketNotification,
) {

  notificationListeners.forEach(
    (listener) => {

      listener(
        notification,
      );
    },
  );
}


export function addNotificationListener(
  listener:
    NotificationListener,
) {

  notificationListeners.add(
    listener,
  );


  return () => {

    notificationListeners.delete(
      listener,
    );
  };
}


// =============================================================================
// Planner Presence
// =============================================================================

function emitPlannerPresence(
  plannerId:
    number,

  users:
    PlannerPresenceUser[],
) {

  latestPlannerPresence.set(
    plannerId,
    users,
  );


  const listeners =
    plannerPresenceListeners.get(
      plannerId,
    );


  listeners?.forEach(
    (listener) => {

      listener(
        users,
      );
    },
  );
}


export function addPlannerPresenceListener(
  plannerId:
    number,

  listener:
    PlannerPresenceListener,
) {

  let listeners =
    plannerPresenceListeners.get(
      plannerId,
    );


  if (
    !listeners
  ) {

    listeners =
      new Set();


    plannerPresenceListeners.set(
      plannerId,
      listeners,
    );
  }


  listeners.add(
    listener,
  );


  // 이미 받은 presence가 있다면
  // 새 listener에게 즉시 전달

  const cached =
    latestPlannerPresence.get(
      plannerId,
    );


  if (
    cached
  ) {

    listener(
      cached,
    );
  }


  return () => {

    const current =
      plannerPresenceListeners.get(
        plannerId,
      );


    current?.delete(
      listener,
    );


    if (
      current &&
      current.size === 0
    ) {

      plannerPresenceListeners.delete(
        plannerId,
      );
    }
  };
}


// =============================================================================
// Planner Change
// =============================================================================

function emitPlannerChange(
  plannerId:
    number,

  event:
    PlannerChangeEvent,
) {

  const listeners =
    plannerChangeListeners.get(
      plannerId,
    );


  listeners?.forEach(
    (listener) => {

      listener(
        event,
      );
    },
  );
}


export function addPlannerChangeListener(
  plannerId:
    number,

  listener:
    PlannerChangeListener,
) {

  let listeners =
    plannerChangeListeners.get(
      plannerId,
    );


  if (
    !listeners
  ) {

    listeners =
      new Set();


    plannerChangeListeners.set(
      plannerId,
      listeners,
    );
  }


  listeners.add(
    listener,
  );


  return () => {

    const current =
      plannerChangeListeners.get(
        plannerId,
      );


    current?.delete(
      listener,
    );


    if (
      current &&
      current.size === 0
    ) {

      plannerChangeListeners.delete(
        plannerId,
      );
    }
  };
}


// =============================================================================
// Subscribe - notification
// =============================================================================

function subscribeNotification() {

  if (
    !stompClient?.connected
  ) {

    return;
  }


  stompClient.subscribe(
    '/user/queue/notifications',

    (
      message:
        IMessage,
    ) => {

      try {

        const notification:
          WebSocketNotification =
          JSON.parse(
            message.body,
          );


        console.log(
          '[WebSocket] 알림 수신:',
          notification,
        );


        emitNotification(
          notification,
        );

      } catch (
        error
      ) {

        console.error(
          '[WebSocket] 알림 파싱 실패:',
          error,
        );
      }
    },
  );
}


// =============================================================================
// Subscribe - planner presence
// =============================================================================

function subscribePlannerPresence(
  plannerId:
    number,
) {

  if (
    !stompClient?.connected
  ) {

    return;
  }


  if (
    plannerPresenceSubscriptions.has(
      plannerId,
    )
  ) {

    return;
  }


  console.log(
    '[PlannerPresence] 구독:',
    plannerId,
  );


  const subscription =
    stompClient.subscribe(
      `/topic/planners/${plannerId}/presence`,

      (
        message:
          IMessage,
      ) => {

        try {

          const users:
            PlannerPresenceUser[] =
            JSON.parse(
              message.body,
            );


          console.log(
            '[PlannerPresence] 수신:',
            plannerId,
            users,
          );


          emitPlannerPresence(
            plannerId,
            users,
          );

        } catch (
          error
        ) {

          console.error(
            '[PlannerPresence] 파싱 실패:',
            error,
          );
        }
      },
    );


  plannerPresenceSubscriptions.set(
    plannerId,
    subscription,
  );
}


// =============================================================================
// Subscribe - planner changes
// =============================================================================

function subscribePlannerChanges(
  plannerId:
    number,
) {

  if (
    !stompClient?.connected
  ) {

    return;
  }


  if (
    plannerChangeSubscriptions.has(
      plannerId,
    )
  ) {

    return;
  }


  console.log(
    '[PlannerChange] 구독:',
    plannerId,
  );


  const subscription =
    stompClient.subscribe(
      `/topic/planners/${plannerId}/changes`,

      (
        message:
          IMessage,
      ) => {

        try {

          const event:
            PlannerChangeEvent =
            JSON.parse(
              message.body,
            );


          console.log(
            '[PlannerChange] 수신:',
            event,
          );


          emitPlannerChange(
            plannerId,
            event,
          );

        } catch (
          error
        ) {

          console.error(
            '[PlannerChange] 파싱 실패:',
            error,
          );
        }
      },
    );


  plannerChangeSubscriptions.set(
    plannerId,
    subscription,
  );
}


// =============================================================================
// JOIN
// =============================================================================

function sendPlannerJoin(
  plannerId:
    number,
) {

  if (
    !stompClient?.connected
  ) {

    return;
  }


  console.log(
    '[PlannerPresence] JOIN 전송:',
    plannerId,
  );


  stompClient.publish({
    destination:
      `/app/planners/${plannerId}/join`,

    body:
      '',
  });
}


export function joinPlannerPresence(
  plannerId:
    number,
) {

  joinedPlannerIds.add(
    plannerId,
  );


  if (
    !stompClient?.connected
  ) {

    console.log(
      '[PlannerPresence] 연결 전 JOIN 예약:',
      plannerId,
    );


    return;
  }


  // 먼저 구독해야 JOIN broadcast를 놓치지 않는다.

  subscribePlannerPresence(
    plannerId,
  );


  subscribePlannerChanges(
    plannerId,
  );


  sendPlannerJoin(
    plannerId,
  );
}


// =============================================================================
// LEAVE
// =============================================================================

export function leavePlannerPresence(
  plannerId:
    number,
) {

  joinedPlannerIds.delete(
    plannerId,
  );


  if (
    stompClient?.connected
  ) {

    console.log(
      '[PlannerPresence] LEAVE 전송:',
      plannerId,
    );


    stompClient.publish({
      destination:
        `/app/planners/${plannerId}/leave`,

      body:
        '',
    });
  }


  const presenceSubscription =
    plannerPresenceSubscriptions.get(
      plannerId,
    );


  presenceSubscription?.unsubscribe();


  plannerPresenceSubscriptions.delete(
    plannerId,
  );


  const changeSubscription =
    plannerChangeSubscriptions.get(
      plannerId,
    );


  changeSubscription?.unsubscribe();


  plannerChangeSubscriptions.delete(
    plannerId,
  );


  latestPlannerPresence.delete(
    plannerId,
  );
}


// =============================================================================
// reconnect 복구
// =============================================================================

function restorePlannerSubscriptions() {

  for (
    const plannerId of
      joinedPlannerIds
  ) {

    subscribePlannerPresence(
      plannerId,
    );


    subscribePlannerChanges(
      plannerId,
    );


    sendPlannerJoin(
      plannerId,
    );
  }
}


// =============================================================================
// Connect
// =============================================================================

export async function connectNotificationSocket(
  onNotification?:
    NotificationListener,
) {

  if (
    onNotification
  ) {

    notificationListeners.add(
      onNotification,
    );
  }


  if (
    stompClient?.connected ||
    isConnecting
  ) {

    return;
  }


  const token =
    await tokenStorage.get();


  if (
    !token
  ) {

    console.log(
      '[WebSocket] access token 없음',
    );


    return;
  }


  isConnecting =
    true;


  const version =
    ++connectionVersion;


  const client =
    new Client({
      brokerURL:
        getWebSocketUrl(),

      connectHeaders: {
        Authorization:
          `Bearer ${token}`,
      },

      reconnectDelay:
        5000,

      heartbeatIncoming:
        10000,

      heartbeatOutgoing:
        10000,

      debug: (
        message,
      ) => {

        console.log(
          '[WebSocket]',
          message,
        );
      },
    });


  stompClient =
    client;


  client.onConnect =
    () => {

      if (
        version !==
        connectionVersion
      ) {

        return;
      }


      console.log(
        '[WebSocket] 연결 성공',
      );


      isConnecting =
        false;


      // reconnect 시 기존 subscription 객체는 유효하지 않으므로 초기화

      plannerPresenceSubscriptions.clear();

      plannerChangeSubscriptions.clear();


      subscribeNotification();


      restorePlannerSubscriptions();
    };


  client.onStompError =
    (
      frame,
    ) => {

      console.error(
        '[WebSocket] STOMP 오류:',
        frame.headers[
          'message'
        ],
      );


      console.error(
        frame.body,
      );
    };


  client.onWebSocketError =
    (
      error,
    ) => {

      console.error(
        '[WebSocket] WebSocket 오류:',
        error,
      );
    };


  client.onWebSocketClose =
    () => {

      console.log(
        '[WebSocket] 연결 종료',
      );


      isConnecting =
        false;


      plannerPresenceSubscriptions.clear();

      plannerChangeSubscriptions.clear();
    };


  client.activate();
}


// =============================================================================
// Disconnect
// =============================================================================

export async function disconnectNotificationSocket() {

  connectionVersion++;


  isConnecting =
    false;


  joinedPlannerIds.clear();

  plannerPresenceSubscriptions.clear();

  plannerChangeSubscriptions.clear();

  latestPlannerPresence.clear();


  if (
    stompClient
  ) {

    try {

      await stompClient.deactivate();

    } catch (
      error
    ) {

      console.error(
        '[WebSocket] 연결 종료 실패:',
        error,
      );
    }
  }


  stompClient =
    null;
}


// =============================================================================
// Status
// =============================================================================

export function isNotificationSocketConnected() {

  return (
    stompClient?.connected ??
    false
  );
}