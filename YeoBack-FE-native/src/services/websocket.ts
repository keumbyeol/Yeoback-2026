import {
  Client,
  type IMessage,
  type StompSubscription,
} from '@stomp/stompjs';

import { Platform } from 'react-native';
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
  actionStatus: 'NONE' | 'PENDING' | 'ACCEPTED' | 'REJECTED';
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

type NotificationListener = (
  notification: WebSocketNotification,
) => void;

type PlannerPresenceListener = (
  users: PlannerPresenceUser[],
) => void;

type PlannerChangeListener = (
  event: PlannerChangeEvent,
) => void;

type PlannerCursorListener = (
  event: PlannerCursorEvent,
) => void;

// =============================================================================
// State
// =============================================================================

let stompClient: Client | null = null;
let isConnecting = false;
let connectionVersion = 0;

const CURSOR_CLIENT_ID =
  `cursor-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const notificationListeners = new Set<NotificationListener>();

const plannerPresenceListeners =
  new Map<number, Set<PlannerPresenceListener>>();

const plannerChangeListeners =
  new Map<number, Set<PlannerChangeListener>>();

const plannerCursorListeners =
  new Map<number, Set<PlannerCursorListener>>();

const joinedPlannerIds = new Set<number>();

const plannerPresenceSubscriptions =
  new Map<number, StompSubscription>();

const plannerChangeSubscriptions =
  new Map<number, StompSubscription>();

const plannerCursorSubscriptions =
  new Map<number, StompSubscription>();

const latestPlannerPresence =
  new Map<number, PlannerPresenceUser[]>();

// =============================================================================
// JWT
// =============================================================================

type JwtPayload = {
  exp?: number;
};

function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');

    if (parts.length !== 3) {
      return null;
    }

    const base64 = parts[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const padded = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      '=',
    );

    if (typeof atob !== 'function') {
      return null;
    }

    const binary = atob(padded);

    const bytes = Uint8Array.from(
      binary,
      (character) => character.charCodeAt(0),
    );

    const json = new TextDecoder().decode(bytes);
    const payload: unknown = JSON.parse(json);

    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      return null;
    }

    const exp = (payload as { exp?: unknown }).exp;

    return {
      exp: typeof exp === 'number' ? exp : undefined,
    };
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);

  if (!payload || typeof payload.exp !== 'number') {
    return false;
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);

  return payload.exp <= nowInSeconds;
}

function isAuthenticationError(
  message: string,
  body: string,
): boolean {
  const combined = `${message} ${body}`.toLowerCase();

  return (
    combined.includes('expiredjwt') ||
    combined.includes('jwt expired') ||
    combined.includes('token expired') ||
    combined.includes('expired token') ||
    combined.includes('unauthorized') ||
    combined.includes('unauthenticated') ||
    combined.includes('authentication failed') ||
    combined.includes('invalid token') ||
    combined.includes('invalid jwt') ||
    combined.includes('access denied') ||
    combined.includes('인증 실패') ||
    combined.includes('토큰 만료') ||
    combined.includes('토큰이 만료')
  );
}

function stopClientReconnection(client: Client): void {
  client.reconnectDelay = 0;

  if (stompClient === client) {
    connectionVersion++;
    stompClient = null;
  }

  isConnecting = false;

  plannerPresenceSubscriptions.clear();
  plannerChangeSubscriptions.clear();
  plannerCursorSubscriptions.clear();

  void client.deactivate().catch((error: unknown) => {
    console.error(
      '[WebSocket] 인증 실패 후 연결 종료 실패:',
      error,
    );
  });
}

// =============================================================================
// WebSocket URL
// =============================================================================

function getWebSocketUrl(): string {
  const envApiBaseUrl =
    Platform.OS === 'web'
      ? process.env.EXPO_PUBLIC_API_BASE_URL
      : process.env.EXPO_PUBLIC_API_BASE_URL_NATIVE ??
        process.env.EXPO_PUBLIC_API_BASE_URL;

  if (!envApiBaseUrl) {
    throw new Error('API 주소가 설정되지 않았습니다.');
  }

  const apiUrl = new URL(envApiBaseUrl.trim());

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const hostname = window.location.hostname;

    const isPrivateHost =
      /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(
        hostname,
      );

    if (
      isPrivateHost &&
      (apiUrl.hostname === 'localhost' ||
        apiUrl.hostname === '127.0.0.1')
    ) {
      apiUrl.hostname = hostname;
    }
  }

  apiUrl.protocol =
    apiUrl.protocol === 'https:' ? 'wss:' : 'ws:';

  apiUrl.pathname =
    `${apiUrl.pathname.replace(/\/$/, '')}/ws`;

  const webSocketUrl = apiUrl.toString();

  console.log('[WebSocket] 연결 대상:', webSocketUrl);

  return webSocketUrl;
}

// =============================================================================
// Notification
// =============================================================================

function emitNotification(
  notification: WebSocketNotification,
): void {
  notificationListeners.forEach((listener) => {
    listener(notification);
  });
}

export function addNotificationListener(
  listener: NotificationListener,
): () => void {
  notificationListeners.add(listener);

  return () => {
    notificationListeners.delete(listener);
  };
}

// =============================================================================
// Planner Presence
// =============================================================================

function emitPlannerPresence(
  plannerId: number,
  users: PlannerPresenceUser[],
): void {
  latestPlannerPresence.set(plannerId, users);

  const listeners = plannerPresenceListeners.get(plannerId);

  listeners?.forEach((listener) => {
    listener(users);
  });
}

export function addPlannerPresenceListener(
  plannerId: number,
  listener: PlannerPresenceListener,
): () => void {
  let listeners = plannerPresenceListeners.get(plannerId);

  if (!listeners) {
    listeners = new Set<PlannerPresenceListener>();
    plannerPresenceListeners.set(plannerId, listeners);
  }

  listeners.add(listener);

  const cached = latestPlannerPresence.get(plannerId);

  if (cached) {
    listener(cached);
  }

  return () => {
    const current = plannerPresenceListeners.get(plannerId);

    current?.delete(listener);

    if (current && current.size === 0) {
      plannerPresenceListeners.delete(plannerId);
    }
  };
}

// =============================================================================
// Planner Change
// =============================================================================

function emitPlannerChange(
  plannerId: number,
  event: PlannerChangeEvent,
): void {
  const listeners = plannerChangeListeners.get(plannerId);

  listeners?.forEach((listener) => {
    listener(event);
  });
}

export function addPlannerChangeListener(
  plannerId: number,
  listener: PlannerChangeListener,
): () => void {
  let listeners = plannerChangeListeners.get(plannerId);

  if (!listeners) {
    listeners = new Set<PlannerChangeListener>();
    plannerChangeListeners.set(plannerId, listeners);
  }

  listeners.add(listener);

  return () => {
    const current = plannerChangeListeners.get(plannerId);

    current?.delete(listener);

    if (current && current.size === 0) {
      plannerChangeListeners.delete(plannerId);
    }
  };
}

// =============================================================================
// Planner Cursor
// =============================================================================

function emitPlannerCursor(
  plannerId: number,
  event: PlannerCursorEvent,
): void {
  if (event.clientId === CURSOR_CLIENT_ID) {
    return;
  }

  const listeners = plannerCursorListeners.get(plannerId);

  listeners?.forEach((listener) => {
    listener(event);
  });
}

export function addPlannerCursorListener(
  plannerId: number,
  listener: PlannerCursorListener,
): () => void {
  let listeners = plannerCursorListeners.get(plannerId);

  if (!listeners) {
    listeners = new Set<PlannerCursorListener>();
    plannerCursorListeners.set(plannerId, listeners);
  }

  listeners.add(listener);

  return () => {
    const current = plannerCursorListeners.get(plannerId);

    current?.delete(listener);

    if (current && current.size === 0) {
      plannerCursorListeners.delete(plannerId);
    }
  };
}

// =============================================================================
// Cursor Send
// =============================================================================

export function sendPlannerCursor(
  plannerId: number,
  x: number,
  y: number,
  route: string,
): void {
  if (!stompClient?.connected) {
    return;
  }

  stompClient.publish({
    destination: `/app/planners/${plannerId}/cursor`,
    body: JSON.stringify({
      clientId: CURSOR_CLIENT_ID,
      x,
      y,
      route,
    }),
  });
}

// =============================================================================
// Subscribe - Notification
// =============================================================================

function subscribeNotification(): void {
  if (!stompClient?.connected) {
    return;
  }

  stompClient.subscribe(
    '/user/queue/notifications',
    (message: IMessage) => {
      try {
        const notification: WebSocketNotification =
          JSON.parse(message.body);

        console.log(
          '[WebSocket] 알림 수신:',
          notification,
        );

        emitNotification(notification);
      } catch (error) {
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
  plannerId: number,
): void {
  if (!stompClient?.connected) {
    return;
  }

  if (plannerPresenceSubscriptions.has(plannerId)) {
    return;
  }

  console.log(
    '[PlannerPresence] 구독:',
    plannerId,
  );

  const subscription = stompClient.subscribe(
    `/topic/planners/${plannerId}/presence`,
    (message: IMessage) => {
      try {
        const users: PlannerPresenceUser[] =
          JSON.parse(message.body);

        console.log(
          '[PlannerPresence] 수신:',
          plannerId,
          users,
        );

        emitPlannerPresence(plannerId, users);
      } catch (error) {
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
  plannerId: number,
): void {
  if (!stompClient?.connected) {
    return;
  }

  if (plannerChangeSubscriptions.has(plannerId)) {
    return;
  }

  console.log(
    '[PlannerChange] 구독:',
    plannerId,
  );

  const subscription = stompClient.subscribe(
    `/topic/planners/${plannerId}/changes`,
    (message: IMessage) => {
      try {
        const event: PlannerChangeEvent =
          JSON.parse(message.body);

        console.log(
          '[PlannerChange] 수신:',
          event,
        );

        emitPlannerChange(plannerId, event);
      } catch (error) {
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
  plannerId: number,
): void {
  if (!stompClient?.connected) {
    return;
  }

  if (plannerCursorSubscriptions.has(plannerId)) {
    return;
  }

  console.log(
    '[PlannerCursor] 구독:',
    plannerId,
  );

  const subscription = stompClient.subscribe(
    `/topic/planners/${plannerId}/cursor`,
    (message: IMessage) => {
      try {
        const event: PlannerCursorEvent =
          JSON.parse(message.body);

        emitPlannerCursor(plannerId, event);
      } catch (error) {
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
  plannerId: number,
): void {
  if (!stompClient?.connected) {
    return;
  }

  console.log(
    '[PlannerPresence] JOIN 전송:',
    plannerId,
  );

  stompClient.publish({
    destination: `/app/planners/${plannerId}/join`,
    body: '',
  });
}

export function joinPlannerPresence(
  plannerId: number,
): void {
  joinedPlannerIds.add(plannerId);

  if (!stompClient?.connected) {
    console.log(
      '[PlannerPresence] 연결 전 JOIN 예약:',
      plannerId,
    );
    return;
  }

  subscribePlannerPresence(plannerId);
  subscribePlannerChanges(plannerId);
  subscribePlannerCursor(plannerId);

  sendPlannerJoin(plannerId);
}

// =============================================================================
// LEAVE
// =============================================================================

export function leavePlannerPresence(
  plannerId: number,
): void {
  joinedPlannerIds.delete(plannerId);

  if (stompClient?.connected) {
    console.log(
      '[PlannerPresence] LEAVE 전송:',
      plannerId,
    );

    stompClient.publish({
      destination: `/app/planners/${plannerId}/leave`,
      body: '',
    });
  }

  const presenceSubscription =
    plannerPresenceSubscriptions.get(plannerId);

  presenceSubscription?.unsubscribe();
  plannerPresenceSubscriptions.delete(plannerId);

  const changeSubscription =
    plannerChangeSubscriptions.get(plannerId);

  changeSubscription?.unsubscribe();
  plannerChangeSubscriptions.delete(plannerId);

  const cursorSubscription =
    plannerCursorSubscriptions.get(plannerId);

  cursorSubscription?.unsubscribe();
  plannerCursorSubscriptions.delete(plannerId);

  latestPlannerPresence.delete(plannerId);
}

// =============================================================================
// Reconnect 복구
// =============================================================================

function restorePlannerSubscriptions(): void {
  for (const plannerId of joinedPlannerIds) {
    subscribePlannerPresence(plannerId);
    subscribePlannerChanges(plannerId);
    subscribePlannerCursor(plannerId);

    sendPlannerJoin(plannerId);
  }
}

// =============================================================================
// Connect
// =============================================================================

export async function connectNotificationSocket(
  onNotification?: NotificationListener,
): Promise<void> {
  if (onNotification) {
    notificationListeners.add(onNotification);
  }

  if (stompClient?.connected || isConnecting) {
    return;
  }

  const initialToken = await tokenStorage.get();

  if (!initialToken) {
    console.log(
      '[WebSocket] access token 없음',
    );
    return;
  }

  if (isTokenExpired(initialToken)) {
    console.warn(
      '[WebSocket] 저장된 access token이 만료되어 연결하지 않습니다.',
    );
    return;
  }

  isConnecting = true;

  const version = ++connectionVersion;

  let brokerURL: string;

  try {
    brokerURL = getWebSocketUrl();
  } catch (error) {
    isConnecting = false;
    throw error;
  }

  console.log(
    '[WebSocket] 연결 대상:',
    brokerURL,
  );

  const client = new Client({
    brokerURL,

    reconnectDelay: 0,

    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,

    debug: (message) => {
      const sanitized = message.replace(
        /(Authorization\s*:\s*Bearer\s+)[^\s\\]+/gi,
        '$1[REDACTED]',
      );

      console.log(
        '[WebSocket]',
        sanitized,
      );
    },
  });

  client.beforeConnect = async () => {
    if (version !== connectionVersion) {
      throw new Error(
        '이미 종료된 WebSocket 연결입니다.',
      );
    }

    const latestToken = await tokenStorage.get();

    if (!latestToken) {
      console.warn(
        '[WebSocket] CONNECT 직전 access token 없음',
      );

      stopClientReconnection(client);
      return;
    }

    if (isTokenExpired(latestToken)) {
      console.warn(
        '[WebSocket] CONNECT 직전 JWT 만료 확인',
      );

      stopClientReconnection(client);
      return;
    }

    client.connectHeaders = {
      Authorization: `Bearer ${latestToken}`,
    };

    console.log(
      '[WebSocket] CONNECT 직전 최신 access token 적용',
    );
  };

  stompClient = client;

  client.onConnect = () => {
    if (version !== connectionVersion) {
      return;
    }

    console.log(
      '[WebSocket] 연결 성공',
    );

    isConnecting = false;

    plannerPresenceSubscriptions.clear();
    plannerChangeSubscriptions.clear();
    plannerCursorSubscriptions.clear();

    subscribeNotification();
    restorePlannerSubscriptions();
  };

  client.onStompError = (frame) => {
    const message = frame.headers['message'] ?? '';
    const body = frame.body ?? '';

    console.error(
      '[WebSocket] STOMP 오류:',
      message,
    );

    if (isAuthenticationError(message, body)) {
      console.warn(
        '[WebSocket] 인증 오류로 재연결을 중단합니다.',
      );

      stopClientReconnection(client);
      return;
    }

    console.error(
      '[WebSocket] STOMP 오류 상세:',
      body,
    );
  };

  client.onWebSocketError = (error) => {
    console.error(
      '[WebSocket] WebSocket 오류:',
      error,
    );
  };

  client.onWebSocketClose = () => {
    console.log(
      '[WebSocket] 연결 종료',
    );

    if (version !== connectionVersion) {
      return;
    }

    isConnecting = false;

    plannerPresenceSubscriptions.clear();
    plannerChangeSubscriptions.clear();
    plannerCursorSubscriptions.clear();
  };

  client.activate();
}

// =============================================================================
// Disconnect
// =============================================================================

export async function disconnectNotificationSocket(): Promise<void> {
  connectionVersion++;
  isConnecting = false;

  joinedPlannerIds.clear();

  plannerPresenceSubscriptions.clear();
  plannerChangeSubscriptions.clear();
  plannerCursorSubscriptions.clear();

  latestPlannerPresence.clear();

  const client = stompClient;

  stompClient = null;

  if (client) {
    try {
      await client.deactivate();
    } catch (error) {
      console.error(
        '[WebSocket] 연결 종료 실패:',
        error,
      );
    }
  }
}

// =============================================================================
// Status
// =============================================================================

export function isNotificationSocketConnected(): boolean {
  return stompClient?.connected ?? false;
}

// =========================================================
// 기존 STOMP 클라이언트 조회
// 채팅방에서 알림·플래너 WebSocket 연결을 재사용
// =========================================================

export function getConnectedStompClient(): Client | null {
  if (!stompClient || !stompClient.connected) {
    return null;
  }

  return stompClient;
}