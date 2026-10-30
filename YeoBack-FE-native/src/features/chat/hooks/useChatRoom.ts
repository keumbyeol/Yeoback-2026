import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import type { StompSubscription } from '@stomp/stompjs';

import {
  getChatMessages,
  markChatRoomRead,
  sendChatMessage,
  type ChatMessage as ApiChatMessage,
} from '@/api/chat';

import {
  getMyPage,
} from '@/api/auth';

import type {
  ChatMessage as WindowChatMessage,
} from '@/common/components/chat/ChatWindow';

import {
  getConnectedStompClient,
} from '@/services/websocket';

// =========================================================
// Types
// =========================================================

type UseChatRoomOptions = {
  roomId: number | null;
  enabled?: boolean;

  currentUserId?: number | null;
  currentUserEmail?: string | null;

  onUnreadChange?: () => void | Promise<void>;
};

type UseChatRoomResult = {
  messages: WindowChatMessage[];
  input: string;

  loading: boolean;
  sending: boolean;
  connected: boolean;
  error: string | null;

  setInput: (value: string) => void;
  sendMessage: () => Promise<void>;
  refreshMessages: () => Promise<void>;
};

// =========================================================
// Hook
// =========================================================

export function useChatRoom({
  roomId,
  enabled = true,
  currentUserId,
  onUnreadChange,
}: UseChatRoomOptions): UseChatRoomResult {
  const [messages, setMessages] =
    useState<WindowChatMessage[]>([]);

  const [input, setInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // 현재 로그인 사용자 닉네임
  const [currentNickname, setCurrentNickname] =
    useState<string | null>(null);

  const subscriptionRef =
    useRef<StompSubscription | null>(null);

  const generationRef = useRef(0);

  // 현재 채팅방이 실제로 열려 있는지 확인
  const activeRoomRef = useRef<number | null>(null);

  // 읽음 처리 중복 요청 방지
  const readingRef = useRef(false);

  // 읽음 처리 중 추가 메시지가 도착했는지 확인
  const pendingReadRef = useRef(false);

  // 콜백 변경으로 WebSocket이 재연결되지 않도록 관리
  const onUnreadChangeRef = useRef(onUnreadChange);

  useEffect(() => {
    onUnreadChangeRef.current = onUnreadChange;
  }, [onUnreadChange]);

  // =========================================================
  // 현재 로그인 사용자 정보 조회
  // =========================================================

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;

    const loadCurrentUser = async () => {
      try {
        const user = await getMyPage();

        if (cancelled) {
          return;
        }

        setCurrentNickname(user.nickname);
      } catch (err) {
        console.error(
          '[Chat] 로그인 사용자 정보 조회 실패:',
          err,
        );
      }
    };

    void loadCurrentUser();

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  // =========================================================
  // DTO -> ChatWindow 메시지 변환
  // =========================================================

  const normalizeMessage = useCallback(
    (message: ApiChatMessage): WindowChatMessage => {
      // 1순위: userId 비교
      const mineById =
        currentUserId != null &&
        message.senderId === currentUserId;

      // 2순위: 닉네임 비교
      const mineByNickname =
        currentUserId == null &&
        currentNickname != null &&
        message.senderNickname === currentNickname;

      const isMine =
        mineById || mineByNickname;

      return {
        id: String(message.messageId),

        role: isMine
          ? 'user'
          : 'other',

        text: message.content,

        senderId: message.senderId,
        senderName: message.senderNickname,
        createdAt: message.createdAt,
      };
    },
    [
      currentUserId,
      currentNickname,
    ],
  );

  // =========================================================
  // 메시지 중복 제거
  // =========================================================

  const mergeMessages = useCallback(
    (
      previous: WindowChatMessage[],
      incoming: WindowChatMessage[],
    ): WindowChatMessage[] => {
      const map =
        new Map<string, WindowChatMessage>();

      previous.forEach((message) => {
        map.set(message.id, message);
      });

      incoming.forEach((message) => {
        map.set(message.id, message);
      });

      return Array.from(map.values()).sort((a, b) => {
        const aTime = a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;

        const bTime = b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;

        return aTime - bTime;
      });
    },
    [],
  );

  // =========================================================
  // 채팅방 읽음 처리
  // =========================================================

  const markCurrentRoomRead = useCallback(
    async (targetRoomId: number) => {
      if (activeRoomRef.current !== targetRoomId) {
        return;
      }

      // 이미 읽음 처리 중이면 완료 후 한 번 더 실행
      if (readingRef.current) {
        pendingReadRef.current = true;
        return;
      }

      readingRef.current = true;

      try {
        do {
          pendingReadRef.current = false;

          if (activeRoomRef.current !== targetRoomId) {
            break;
          }

          await markChatRoomRead(targetRoomId);
        } while (
          pendingReadRef.current &&
          activeRoomRef.current === targetRoomId
        );

        if (activeRoomRef.current === targetRoomId) {
          await onUnreadChangeRef.current?.();
        }
      } catch (err) {
        console.error(
          '[Chat] 채팅방 읽음 처리 실패:',
          err,
        );
      } finally {
        readingRef.current = false;
      }
    },
    [],
  );

  // =========================================================
  // 이전 메시지 조회
  // =========================================================

  const refreshMessages = useCallback(async () => {
    if (!enabled || roomId == null) {
      return;
    }

    const generation = generationRef.current;

    setLoading(true);
    setError(null);

    try {
      const response = await getChatMessages(roomId);

      if (generation !== generationRef.current) {
        return;
      }

      const normalized = response.map(normalizeMessage);

      setMessages((previous) =>
        mergeMessages(previous, normalized),
      );
    } catch (err) {
      if (generation !== generationRef.current) {
        return;
      }

      console.error('[Chat] 메시지 조회 실패:', err);

      setError('채팅 내역을 불러오지 못했습니다.');
    } finally {
      if (generation === generationRef.current) {
        setLoading(false);
      }
    }
  }, [
    enabled,
    roomId,
    normalizeMessage,
    mergeMessages,
  ]);

  // =========================================================
  // 채팅방 변경 시 초기화 및 읽음 처리
  // =========================================================

  useEffect(() => {
    generationRef.current += 1;

    setMessages([]);
    setInput('');
    setError(null);
    setConnected(false);

    if (enabled && roomId != null) {
      activeRoomRef.current = roomId;

      void refreshMessages();

      // 채팅방에 실제로 들어왔으므로 읽음 처리
      void markCurrentRoomRead(roomId);
    } else {
      activeRoomRef.current = null;
    }

    return () => {
      generationRef.current += 1;

      if (activeRoomRef.current === roomId) {
        activeRoomRef.current = null;
      }
    };
  }, [
    enabled,
    roomId,
    refreshMessages,
    markCurrentRoomRead,
  ]);

  // =========================================================
  // WebSocket 연결 및 구독
  // =========================================================

  useEffect(() => {
    if (!enabled || roomId == null) {
      return;
    }

    let cancelled = false;

    let subscribedClient: ReturnType<
      typeof getConnectedStompClient
    > = null;

    let subscription: StompSubscription | null = null;
    let joined = false;

    const connectRoom = () => {
      if (cancelled) {
        return;
      }

      const client = getConnectedStompClient();

      if (!client) {
        setConnected(false);
        return;
      }

      if (client === subscribedClient && subscription) {
        return;
      }

      if (subscription) {
        try {
          subscription.unsubscribe();
        } catch {
          // 이미 종료된 구독
        }

        subscription = null;
      }

      subscribedClient = client;

      try {
        subscription = client.subscribe(
          `/topic/chat/${roomId}`,
          (frame) => {
            if (cancelled) {
              return;
            }

            try {
              const received = JSON.parse(
                frame.body,
              ) as ApiChatMessage;

              if (
                received.messageId == null ||
                received.roomId !== roomId
              ) {
                return;
              }

              setMessages((previous) =>
                mergeMessages(
                  previous,
                  [normalizeMessage(received)],
                ),
              );

              // 채팅방이 열린 상태에서 새 메시지가 도착하면
              // 해당 채팅방을 읽음 처리
              if (activeRoomRef.current === roomId) {
                void markCurrentRoomRead(roomId);
              }
            } catch (err) {
              console.error(
                '[Chat] 실시간 메시지 처리 실패:',
                err,
              );
            }
          },
        );

        subscriptionRef.current = subscription;

        client.publish({
          destination: `/app/chat/${roomId}/join`,
          body: '{}',
        });

        joined = true;
        setConnected(true);

        console.log('[Chat] 채팅방 연결:', roomId);

        // WebSocket 연결 전에 도착한 메시지도 읽음 처리
        if (activeRoomRef.current === roomId) {
          void markCurrentRoomRead(roomId);
        }
      } catch (err) {
        console.error('[Chat] 구독 실패:', err);
        setConnected(false);
      }
    };

    connectRoom();

    const timer = setInterval(() => {
      if (cancelled) {
        return;
      }

      const client = getConnectedStompClient();

      if (!client) {
        setConnected(false);
        subscribedClient = null;
        subscription = null;
        joined = false;
        return;
      }

      if (!subscription || client !== subscribedClient) {
        connectRoom();
      }
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(timer);

      const client = subscribedClient;

      if (client?.connected && joined) {
        try {
          client.publish({
            destination: `/app/chat/${roomId}/leave`,
            body: '{}',
          });
        } catch (err) {
          console.warn('[Chat] 퇴장 처리 실패:', err);
        }
      }

      try {
        subscription?.unsubscribe();
      } catch {
        // 이미 종료된 구독
      }

      subscriptionRef.current = null;
    };
  }, [
    enabled,
    roomId,
    normalizeMessage,
    mergeMessages,
    markCurrentRoomRead,
  ]);

  // =========================================================
  // 메시지 전송
  // =========================================================

  const sendMessage = useCallback(async () => {
    const content = input.trim();

    if (!content || roomId == null || sending) {
      return;
    }

    setSending(true);
    setError(null);

    try {
      const response = await sendChatMessage(
        roomId,
        content,
      );

      const normalized = normalizeMessage(response);

      setMessages((previous) =>
        mergeMessages(previous, [normalized]),
      );

      setInput('');

      // 본인이 보낸 메시지는 안 읽은 개수에 포함되지 않지만,
      // 열린 채팅방의 읽음 위치는 최신으로 갱신합니다.
      if (activeRoomRef.current === roomId) {
        void markCurrentRoomRead(roomId);
      }
    } catch (err) {
      console.error('[Chat] 메시지 전송 실패:', err);

      setError('메시지를 전송하지 못했습니다.');
    } finally {
      setSending(false);
    }
  }, [
    input,
    roomId,
    sending,
    normalizeMessage,
    mergeMessages,
    markCurrentRoomRead,
  ]);

  return {
    messages,
    input,
    loading,
    sending,
    connected,
    error,
    setInput,
    sendMessage,
    refreshMessages,
  };
}