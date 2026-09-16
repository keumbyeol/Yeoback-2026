import {
  Client,
  type IMessage,
  type StompSubscription,
} from '@stomp/stompjs';

import {
  tokenStorage,
} from '@/lib/auth/tokenStorage';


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
// Cursor
// =============================================================================

export type PlannerCursorEvent = {
  clientId: string;

  userId: number;

  nickname: string;

  x: number;

  y: number;

  route: string | null;
};


// =============================================================================
// Listener Types
// =============================================================================

type NotificationListener =
  (
    notification:
      WebSocketNotification,
  ) => void;


type PlannerPresenceListener =
  (
    users:
      PlannerPresenceUser[],
  ) => void;


type PlannerChangeListener =
  (
    event:
      PlannerChangeEvent,
  ) => void;


type PlannerCursorListener =
  (
    event:
      PlannerCursorEvent,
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


// =============================================================================
// Cursor Client ID
//
// 브라우저 탭 하나당 하나의 ID를 만든다.
//
// 서버에서 이 값이 그대로 돌아오면
// "내가 보낸 Cursor"라는 뜻이므로 렌더링하지 않는다.
// =============================================================================

const CURSOR_CLIENT_ID =
  `cursor-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;


// 알림 listener

const notificationListeners =
  new Set<
    NotificationListener
  >();


// Presence listener

const plannerPresenceListeners =
  new Map<
    number,
    Set<PlannerPresenceListener>
  >();


// Planner Change listener

const plannerChangeListeners =
  new Map<
    number,
    Set<PlannerChangeListener>
  >();


// Cursor listener

const plannerCursorListeners =
  new Map<
    number,
    Set<PlannerCursorListener>
  >();


// 현재 들어가 있는 Planner

const joinedPlannerIds =
  new Set<number>();


// =============================================================================
// Subscriptions
// =============================================================================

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


const plannerCursorSubscriptions =
  new Map<
    number,
    StompSubscription
  >();


// 마지막 Presence 상태 캐시

const latestPlannerPresence =
  new Map<
    number,
    PlannerPresenceUser[]
  >();


// =============================================================================
// WebSocket URL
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

    return (
      normalized.replace(
        'https://',
        'wss://',
      ) +
      '/ws'
    );
  }


  if (
    normalized.startsWith(
      'http://',
    )
  ) {

    return (
      normalized.replace(
        'http://',
        'ws://',
      ) +
      '/ws'
    );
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
    (
      listener,
    ) => {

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
    (
      listener,
    ) => {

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
    (
      listener,
    ) => {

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
// Planner Cursor
// =============================================================================

function emitPlannerCursor(
  plannerId:
    number,

  event:
    PlannerCursorEvent,
) {

  // 내가 보낸 Cursor면 무시
  if (
    event.clientId ===
    CURSOR_CLIENT_ID
  ) {

    return;
  }


  const listeners =
    plannerCursorListeners.get(
      plannerId,
    );


  listeners?.forEach(
    (
      listener,
    ) => {

      listener(
        event,
      );
    },
  );
}


export function addPlannerCursorListener(
  plannerId:
    number,

  listener:
    PlannerCursorListener,
) {

  let listeners =
    plannerCursorListeners.get(
      plannerId,
    );


  if (
    !listeners
  ) {

    listeners =
      new Set();


    plannerCursorListeners.set(
      plannerId,
      listeners,
    );
  }


  listeners.add(
    listener,
  );


  return () => {

    const current =
      plannerCursorListeners.get(
        plannerId,
      );


    current?.delete(
      listener,
    );


    if (
      current &&
      current.size === 0
    ) {

      plannerCursorListeners.delete(
        plannerId,
      );
    }
  };
}


// =============================================================================
// Cursor Send
// =============================================================================

export function sendPlannerCursor(
  plannerId:
    number,

  x:
    number,

  y:
    number,

  route:
    string,
) {

  if (
    !stompClient?.connected
  ) {

    return;
  }


  stompClient.publish({
    destination:
      `/app/planners/${plannerId}/cursor`,

    body:
      JSON.stringify({
        clientId:
          CURSOR_CLIENT_ID,

        x,

        y,

        route,
      }),
  });
}


// =============================================================================
// Subscribe - Notification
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
// Subscribe - Planner Presence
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
// Subscribe - Planner Change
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
// Subscribe - Planner Cursor
// =============================================================================

function subscribePlannerCursor(
  plannerId:
    number,
) {

  if (
    !stompClient?.connected
  ) {

    return;
  }


  if (
    plannerCursorSubscriptions.has(
      plannerId,
    )
  ) {

    return;
  }


  console.log(
    '[PlannerCursor] 구독:',
    plannerId,
  );


  const subscription =
    stompClient.subscribe(
      `/topic/planners/${plannerId}/cursor`,

      (
        message:
          IMessage,
      ) => {

        try {

          const event:
            PlannerCursorEvent =
            JSON.parse(
              message.body,
            );


          emitPlannerCursor(
            plannerId,
            event,
          );

        } catch (
          error
        ) {

          console.error(
            '[PlannerCursor] 파싱 실패:',
            error,
          );
        }
      },
    );


  plannerCursorSubscriptions.set(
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


  // JOIN보다 먼저 subscribe해서
  // 첫 Presence broadcast를 놓치지 않는다.

  subscribePlannerPresence(
    plannerId,
  );


  subscribePlannerChanges(
    plannerId,
  );


  subscribePlannerCursor(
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


  const cursorSubscription =
    plannerCursorSubscriptions.get(
      plannerId,
    );


  cursorSubscription?.unsubscribe();


  plannerCursorSubscriptions.delete(
    plannerId,
  );


  latestPlannerPresence.delete(
    plannerId,
  );
}


// =============================================================================
// Reconnect 복구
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


    subscribePlannerCursor(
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


  // 최초 연결 전에 토큰이 존재하는지만 확인한다.
  // 실제 CONNECT에 사용할 토큰은 beforeConnect에서
  // 매번 tokenStorage에서 새로 읽는다.

  const initialToken =
    await tokenStorage.get();


  if (
    !initialToken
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

      // 중요:
      // 여기에는 고정 connectHeaders를 넣지 않는다.
      //
      // reconnectDelay에 의해 자동 재연결될 때도
      // beforeConnect가 다시 실행되면서
      // 최신 Access Token을 읽도록 한다.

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


  // ===========================================================================
  // 핵심 수정
  //
  // 최초 연결뿐 아니라 자동 reconnect 직전에도 실행된다.
  // 따라서 REST refresh/reissue로 Access Token이 갱신되어 있으면
  // tokenStorage에서 최신 Access Token을 다시 읽어 CONNECT한다.
  // ===========================================================================

  client.beforeConnect =
    async () => {

      const latestToken =
        await tokenStorage.get();


      if (
        !latestToken
      ) {

        console.log(
          '[WebSocket] CONNECT 직전 access token 없음',
        );


        throw new Error(
          'WebSocket 연결에 사용할 Access Token이 없습니다.',
        );
      }


      client.connectHeaders = {
        Authorization:
          `Bearer ${latestToken}`,
      };


      console.log(
        '[WebSocket] CONNECT 직전 최신 access token 적용',
      );
    };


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


      // reconnect 이후 기존 subscription 객체는
      // 더 이상 유효하지 않으므로 초기화

      plannerPresenceSubscriptions.clear();

      plannerChangeSubscriptions.clear();

      plannerCursorSubscriptions.clear();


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

      plannerCursorSubscriptions.clear();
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

  plannerCursorSubscriptions.clear();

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