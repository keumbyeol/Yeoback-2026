// src/common/components/chat/ChatWindow.tsx

import React, {
  useEffect,
  useRef,
} from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

// =========================================================
// 채팅 메시지 타입
//
// AI 채팅과 일반 사용자 채팅 모두 지원
// =========================================================

export type ChatMessage = {
  id: string;

  role: 'user' | 'assistant' | 'other';

  text: string;

  // 일반 채팅용 선택적 정보
  senderId?: number;
  senderName?: string;
  senderProfileImage?: string | null;
  createdAt?: string;
};

// =========================================================
// ChatWindow Props
// =========================================================

type Props = {
  messages: ChatMessage[];

  input: string;

  onChangeInput: (text: string) => void;

  onSend: () => void;

  loading?: boolean;

  placeholder?: string;

  // 일반 채팅방에서 사용할 안내 문구
  emptyMessage?: string;

  // 기존 AI 채팅 추가 렌더링 기능
  renderMessageExtra?: (
    message: ChatMessage,
  ) => React.ReactNode;
};

// =========================================================
// 메시지 시간 표시
// =========================================================

function formatMessageTime(
  createdAt?: string,
): string {
  if (!createdAt) {
    return '';
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

// =========================================================
// ChatWindow
// =========================================================

export function ChatWindow({
  messages,
  input,
  onChangeInput,
  onSend,
  loading = false,
  placeholder = '메시지를 입력하세요',
  emptyMessage,
  renderMessageExtra,
}: Props) {
  const listRef =
    useRef<FlatList<ChatMessage>>(null);

  // 추가: 메시지 입력창 포커스 관리
  const inputRef = useRef<TextInput>(null);

  // =========================================================
  // 메시지 전송 가능 여부
  // =========================================================

  const canSend =
    !loading &&
    input.trim().length > 0;

  // =========================================================
  // 메시지 전송
  //
  // 전송 후에도 입력창 포커스 유지
  // =========================================================

const handleSend = () => {
  if (!canSend) {
    return;
  }

  onSend();

  // 전송 이벤트가 처리된 다음 입력창에 포커스 복구
  requestAnimationFrame(() => {
    inputRef.current?.focus();
  });
};

  // =========================================================
  // 새 메시지 추가 시 자동 스크롤
  // =========================================================

  useEffect(() => {
    if (messages.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({
        animated: true,
      });
    }, 80);

    return () => {
      clearTimeout(timer);
    };
  }, [messages.length]);

  // =========================================================
  // 발신자 이름
  // =========================================================

  const getSenderName = (
    message: ChatMessage,
  ): string => {
    if (message.senderName) {
      return message.senderName;
    }

    if (message.role === 'assistant') {
      return '여백 AI';
    }

    if (message.role === 'user') {
      return '나';
    }

    return '상대방';
  };

  // =========================================================
  // 메시지 렌더링
  // =========================================================

  const renderMessage = (
    message: ChatMessage,
  ) => {
    // 본인 메시지 여부
    const mine = message.role === 'user';

    // 발신자 이름
    const senderName = getSenderName(message);

    // 메시지 시간
    const time = formatMessageTime(
      message.createdAt,
    );

    return (
      <View
        style={{
          alignItems: mine
            ? 'flex-end'
            : 'flex-start',
          marginBottom: 15,
        }}
      >
        {/* =================================================
            상대방 / AI 발신자 정보

            본인 메시지는 이름을 표시하지 않음
        ================================================= */}

        {!mine && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 7,
              marginBottom: 6,
            }}
          >
            {/* 상대방 프로필 이미지 */}

            {message.senderProfileImage ? (
              <Image
                source={{
                  uri: message.senderProfileImage,
                }}
                style={{
                  width: 23,
                  height: 23,
                  borderRadius: 12,
                  backgroundColor: '#E8EDF3',
                }}
              />
            ) : null}

            {/* 상대방 닉네임 / 여백 AI */}

            <Text
              style={{
                fontSize: 12,
                color: '#6C7C90',
                fontWeight: '500',
              }}
            >
              {senderName}
            </Text>
          </View>
        )}

        {/* =================================================
            메시지 말풍선

            본인: 오른쪽 + 하늘색
            상대방: 왼쪽 + 회색
        ================================================= */}

        <View
          style={{
            maxWidth: '88%',
            borderRadius: 15,

            paddingHorizontal: 13,
            paddingVertical: 11,

            backgroundColor: mine
              ? '#DCEBFA'
              : '#F1F4F8',

            // 본인 메시지와 상대방 메시지의
            // 말풍선 모서리를 약간 다르게 표시
            borderBottomRightRadius: mine
              ? 5
              : 15,

            borderBottomLeftRadius: mine
              ? 15
              : 5,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              lineHeight: 22,
              color: '#253449',
            }}
          >
            {message.text}
          </Text>
        </View>

        {/* =================================================
            메시지 전송 시간
        ================================================= */}

        {time !== '' && (
          <Text
            style={{
              marginTop: 5,
              fontSize: 10,
              color: '#94A3B8',
              textAlign: mine
                ? 'right'
                : 'left',
            }}
          >
            {time}
          </Text>
        )}

        {/* =================================================
            기존 AI 채팅 추가 렌더링
        ================================================= */}

        {renderMessageExtra?.(message)}
      </View>
    );
  };

  // =========================================================
  // 화면
  // =========================================================

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
        backgroundColor: '#FFFFFF',
      }}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      {/* =====================================================
          메시지 목록
      ===================================================== */}

      <FlatList
        ref={listRef}
        style={{
          flex: 1,
        }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        data={messages}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"

        // 메시지가 추가되면 아래로 이동
        onContentSizeChange={() => {
          if (messages.length > 0) {
            listRef.current?.scrollToEnd({
              animated: false,
            });
          }
        }}

        // =====================================================
        // 메시지가 없는 경우
        // =====================================================

        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              padding: 24,
            }}
          >
            <Text
              style={{
                color: '#50647D',
                textAlign: 'center',
                lineHeight: 23,
                fontSize: 14,
              }}
            >
              {emptyMessage ??
                '안녕하세요. 여백 AI 여행 도우미입니다.\n여행 일정에 대해 무엇이든 물어보세요.'}
            </Text>
          </View>
        }

        // =====================================================
        // 메시지 렌더링
        // =====================================================

        renderItem={({ item }) =>
          renderMessage(item)
        }

        // =====================================================
        // AI 응답 작성 중 표시
        // =====================================================

        ListFooterComponent={
          loading ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                padding: 8,
              }}
            >
              <ActivityIndicator
                color="#6A9DD2"
              />

              <Text
                style={{
                  color: '#64748B',
                  fontSize: 12,
                }}
              >
                답변을 작성하고 있습니다...
              </Text>
            </View>
          ) : null
        }
      />

      {/* =====================================================
          메시지 입력 영역
      ===================================================== */}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          padding: 12,
          gap: 9,

          borderTopWidth: 1,
          borderTopColor: '#E5EBF1',

          backgroundColor: '#FFFFFF',
        }}
      >
        {/* 메시지 입력창 */}

        <TextInput
          // 추가: 입력창 Ref
          ref={inputRef}

          value={input}
          onChangeText={onChangeInput}

          placeholder={placeholder}
          placeholderTextColor="#94A3B8"

          // Enter 키로 전송
          multiline={false}
          returnKeyType="send"
          enterKeyHint="send"
          onSubmitEditing={handleSend}

          // 추가: Enter로 전송해도 포커스 유지
          submitBehavior="submit"
            blurOnSubmit={false}

          maxLength={3000}
          editable={!loading}

          style={{
            flex: 1,

            maxHeight: 110,
            minHeight: 42,

            borderRadius: 15,
            backgroundColor: '#F4F7FA',

            paddingHorizontal: 13,
            paddingVertical: 10,

            color: '#253449',
            fontSize: 14,
          }}
        />

        {/* =================================================
            전송 버튼
        ================================================= */}

        <Pressable
          onPress={handleSend}
          disabled={!canSend}

          accessibilityRole="button"
          accessibilityLabel="메시지 전송"

          style={{
            backgroundColor: !canSend
              ? '#B7C9DA'
              : '#6A9DD2',

            borderRadius: 13,
            height: 42,

            paddingHorizontal: 15,

            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontWeight: '600',
              fontSize: 14,
            }}
          >
            전송
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}