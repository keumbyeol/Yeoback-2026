import React, {
  useEffect,
  useRef,
} from 'react';

import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant' | 'other';
  text: string;
};

type Props = {
  messages: ChatMessage[];
  input: string;
  onChangeInput: (text: string) => void;
  onSend: () => void;
  loading?: boolean;
  placeholder?: string;
  renderMessageExtra?: (
    message: ChatMessage,
  ) => React.ReactNode;
};

export function ChatWindow({
  messages,
  input,
  onChangeInput,
  onSend,
  loading = false,
  placeholder = '메시지를 입력하세요',
  renderMessageExtra,
}: Props) {
  const listRef = useRef<FlatList<ChatMessage>>(null);

  // 메시지 전송 가능 여부
  const canSend = !loading && input.trim().length > 0;

  // Enter 및 전송 버튼 공통 처리
  const handleSend = () => {
    if (!canSend) {
      return;
    }

    onSend();
  };

  // 새로운 메시지가 추가되면 맨 아래로 이동
  useEffect(() => {
    if (messages.length === 0) return;

    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({
        animated: true,
      });
    }, 80);

    return () => clearTimeout(timer);
  }, [messages.length]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <FlatList
        ref={listRef}
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 20,
          flexGrow: 1,
        }}
        data={messages}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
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
              }}
            >
              안녕하세요. 여백 AI 여행 도우미입니다.
              {'\n'}
              여행 일정에 대해 무엇이든 물어보세요.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const mine = item.role === 'user';

          return (
            <View
              style={{
                alignItems: mine
                  ? 'flex-end'
                  : 'flex-start',
                marginBottom: 13,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: '#6C7C90',
                  marginBottom: 5,
                }}
              >
                {mine
                  ? '나'
                  : item.role === 'assistant'
                    ? '여백 AI'
                    : '상대방'}
              </Text>

              <View
                style={{
                  maxWidth: '88%',
                  borderRadius: 15,
                  paddingHorizontal: 13,
                  paddingVertical: 11,
                  backgroundColor: mine
                    ? '#DCEBFA'
                    : '#F1F4F8',
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    lineHeight: 22,
                    color: '#253449',
                  }}
                >
                  {item.text}
                </Text>
              </View>

              {renderMessageExtra?.(item)}
            </View>
          );
        }}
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
              <ActivityIndicator color="#6A9DD2" />

              <Text style={{ color: '#64748B' }}>
                답변을 작성하고 있습니다...
              </Text>
            </View>
          ) : null
        }
      />

      {/* 메시지 입력 영역 */}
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
        <TextInput
          value={input}
          onChangeText={onChangeInput}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"

          // Enter 키로 메시지 전송
          multiline={false}
          returnKeyType="send"
          enterKeyHint="send"
          onSubmitEditing={handleSend}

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
          }}
        >
          <Text
            style={{
              color: '#FFFFFF',
              fontWeight: '600',
            }}
          >
            전송
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}