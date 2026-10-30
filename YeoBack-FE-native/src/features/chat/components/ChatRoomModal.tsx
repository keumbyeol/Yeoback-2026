// src/features/chat/components/ChatRoomModal.tsx

import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { ChatWindow } from '@/common/components/chat/ChatWindow';

import { useChatRoom } from '../hooks/useChatRoom';

// =========================================================
// Props
// =========================================================

export type ChatRoomModalProps = {
  visible: boolean;
  onClose: () => void;

  roomId: number | null;
  roomName?: string;

  currentUserId?: number | null;
  currentUserEmail?: string | null;

  // 추가: 읽음 상태 변경 알림
  onUnreadChange?: () => void | Promise<void>;
};

// =========================================================
// Constants
// =========================================================

const MODAL_WIDTH = 430;
const MODAL_HEIGHT = 620;
const PADDING = 12;

// =========================================================
// Component
// =========================================================

export function ChatRoomModal({
  visible,
  onClose,
  roomId,
  roomName = '채팅방',
  currentUserId,
  currentUserEmail,
  onUnreadChange,
}: ChatRoomModalProps) {
  const { width, height } = useWindowDimensions();

  const isWeb = Platform.OS === 'web';

  const modalWidth = isWeb
    ? Math.min(MODAL_WIDTH, width - PADDING * 2)
    : width;

  const modalHeight = isWeb
    ? Math.min(MODAL_HEIGHT, height - PADDING * 2)
    : height;

  // ---------------------------------------------------------
  // 모달 위치
  // ---------------------------------------------------------

  const initialX = Math.max(
    PADDING,
    (width - modalWidth) / 2,
  );

  const initialY = Math.max(
    PADDING,
    (height - modalHeight) / 2,
  );

  const [position, setPosition] = useState({
    x: initialX,
    y: initialY,
  });

  const positionRef = useRef(position);

  const dragStartRef = useRef(position);

  const dimensionsRef = useRef({
    width,
    height,
    modalWidth,
    modalHeight,
  });

  dimensionsRef.current = {
    width,
    height,
    modalWidth,
    modalHeight,
  };

  // ---------------------------------------------------------
  // 위치 제한
  // ---------------------------------------------------------

  const clamp = (
    x: number,
    y: number,
  ) => {
    const dimensions = dimensionsRef.current;

    const maxX = Math.max(
      PADDING,
      dimensions.width -
        dimensions.modalWidth -
        PADDING,
    );

    const maxY = Math.max(
      PADDING,
      dimensions.height -
        dimensions.modalHeight -
        PADDING,
    );

    return {
      x: Math.min(
        Math.max(PADDING, x),
        maxX,
      ),
      y: Math.min(
        Math.max(PADDING, y),
        maxY,
      ),
    };
  };

  // ---------------------------------------------------------
  // 모달 열릴 때 중앙 정렬
  // ---------------------------------------------------------

  useEffect(() => {
    if (!visible) {
      return;
    }

    const next = clamp(
      (width - modalWidth) / 2,
      (height - modalHeight) / 2,
    );

    positionRef.current = next;
    setPosition(next);
  }, [
    visible,
    width,
    height,
    modalWidth,
    modalHeight,
  ]);

  // ---------------------------------------------------------
  // 드래그
  // ---------------------------------------------------------

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () =>
        Platform.OS === 'web',

      onMoveShouldSetPanResponder: () =>
        Platform.OS === 'web',

      onPanResponderGrant: () => {
        dragStartRef.current = {
          ...positionRef.current,
        };
      },

      onPanResponderMove: (_, gesture) => {
        if (Platform.OS !== 'web') {
          return;
        }

        const next = clamp(
          dragStartRef.current.x + gesture.dx,
          dragStartRef.current.y + gesture.dy,
        );

        positionRef.current = next;
        setPosition(next);
      },
    }),
  ).current;

  // =========================================================
  // Chat Hook
  // =========================================================

  const {
    messages,
    input,
    loading,
    sending,
    connected,
    error,
    setInput,
    sendMessage,
  } = useChatRoom({
    roomId,
    enabled: visible,
    currentUserId,
    currentUserEmail,
    onUnreadChange,
  });

  // =========================================================
  // Render
  // =========================================================

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(15,23,42,0.30)',
        }}
      >
        {/* 배경 */}

        <Pressable
          onPress={onClose}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
          }}
        />

        {/* 채팅방 */}

        <View
          style={{
            position: isWeb
              ? 'absolute'
              : 'relative',

            left: isWeb ? position.x : 0,
            top: isWeb ? position.y : 0,

            width: modalWidth,
            height: modalHeight,

            backgroundColor: '#FFFFFF',

            borderRadius: isWeb ? 18 : 0,

            overflow: 'hidden',

            shadowColor: '#000000',
            shadowOpacity: 0.12,
            shadowRadius: 20,
            shadowOffset: {
              width: 0,
              height: 8,
            },

            elevation: 8,
          }}
        >
          {/* 드래그 가능한 헤더 */}

          <View
            {...(isWeb
              ? panResponder.panHandlers
              : {})}
            style={{
              height: 62,
              paddingHorizontal: 17,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#FFFFFF',
              borderBottomWidth: 1,
              borderBottomColor: '#E5EBF1',
            }}
          >
            <View
              style={{
                flex: 1,
                paddingRight: 12,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: '#253449',
                }}
              >
                {roomName}
              </Text>

              <Text
                style={{
                  fontSize: 11,
                  color: connected
                    ? '#2F9E67'
                    : '#94A3B8',
                  marginTop: 3,
                }}
              >
                {connected
                  ? '실시간 연결됨'
                  : '연결 대기 중'}
              </Text>
            </View>

            {/* 닫기 */}

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="채팅방 닫기"
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: '#F1F4F8',
              }}
            >
              <Text
                style={{
                  fontSize: 19,
                  color: '#64748B',
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          {/* 오류 */}

          {error && (
            <View
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                backgroundColor: '#FFF1F2',
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: '#BE123C',
                }}
              >
                {error}
              </Text>
            </View>
          )}

          {/* 메시지 영역 */}

          {loading && messages.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <ActivityIndicator
                color="#6A9DD2"
              />

              <Text
                style={{
                  marginTop: 10,
                  fontSize: 12,
                  color: '#64748B',
                }}
              >
                채팅 내역을 불러오는 중입니다.
              </Text>
            </View>
          ) : (
            <ChatWindow
              messages={messages}
              input={input}
              onChangeInput={setInput}
              onSend={() => {
                void sendMessage();
              }}
              loading={sending}
              placeholder="메시지를 입력하세요"
              emptyMessage={
                '아직 메시지가 없습니다.\n첫 메시지를 보내보세요.'
              }
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

export default ChatRoomModal;