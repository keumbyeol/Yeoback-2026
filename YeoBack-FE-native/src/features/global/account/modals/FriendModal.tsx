
import { useEffect, useRef, useState } from 'react';

import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Colors } from '@/constants/theme';
import type { Friend } from '@/api/friends';

type FriendModalProps = {
  visible: boolean;
  focusInput?: boolean;
  friends: Friend[];
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  onClose: () => void;
  onSendRequest: (email: string) => Promise<void>;
  onRemoveFriend: (friendId: number) => Promise<void>;
  onRefresh: () => Promise<void>;
};

const MUTED_GRAY = '#999999';

export function FriendModal({
  visible,
  focusInput = false,
  friends,
  loading,
  actionLoading,
  error,
  onClose,
  onSendRequest,
  onRemoveFriend,
  onRefresh,
}: FriendModalProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!visible) return;

    void onRefresh();
  }, [visible, onRefresh]);

  useEffect(() => {
    if (!visible || !focusInput) return;

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 200);

    return () => clearTimeout(timer);
  }, [visible, focusInput]);

  useEffect(() => {
    if (visible) return;

    setEmail('');
    setMessage(null);
  }, [visible]);

  const handleSend = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setMessage('친구의 이메일을 입력해 주세요.');
      return;
    }

    try {
      setMessage(null);

      await onSendRequest(trimmedEmail);

      setEmail('');
      setMessage('친구 요청을 보냈습니다.');
    } catch {
      setMessage('친구 요청을 보내지 못했습니다.');
    }
  };

  const handleRemove = async (friendId: number) => {
    try {
      setMessage(null);

      await onRemoveFriend(friendId);

      setMessage('친구를 삭제했습니다.');
    } catch {
      setMessage('친구를 삭제하지 못했습니다.');
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 items-center justify-center p-5"
        style={{
          backgroundColor: 'rgba(9, 25, 52, 0.30)',
        }}
        onPress={onClose}
      >
        <Pressable
          className="w-full max-w-[520px] gap-5 rounded-[18px] border bg-white p-6"
          style={{
            maxHeight: '85%',
            borderColor: 'rgba(0, 31, 97, 0.10)',
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.14,
            shadowRadius: 24,
            elevation: 8,
          }}
          onPress={event => {
            event.stopPropagation();
          }}
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text
                className="font-pretendard-semibold text-[22px]"
                style={{ color: Colors.primary }}
              >
                Friends
              </Text>

              <Text
                className="mt-1 font-pretendard-regular text-[12px]"
                style={{ color: MUTED_GRAY }}
              >
                친구 {friends.length}명
              </Text>
            </View>

            <Pressable
              className="h-[34px] w-[34px] items-center justify-center rounded-full bg-[#F3F6FA] active:opacity-60"
              onPress={onClose}
            >
              <Text
                className="-mt-[2px] font-pretendard-regular text-[24px]"
                style={{ color: Colors.primaryMuted }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          <View className="gap-2">
            <Text
              className="font-pretendard-semibold text-[15px]"
              style={{ color: Colors.primary }}
            >
              친구 추가
            </Text>

            <Text
              className="font-pretendard-regular text-[12px]"
              style={{ color: MUTED_GRAY }}
            >
              이메일로 친구 요청을 보낼 수 있어요.
            </Text>

            <View className="mt-1 flex-row items-center gap-2">
              <TextInput
                ref={inputRef}
                value={email}
                onChangeText={setEmail}
                placeholder="친구 이메일"
                placeholderTextColor={MUTED_GRAY}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!actionLoading}
                returnKeyType="send"
                onSubmitEditing={() => {
                  void handleSend();
                }}
                className="h-11 min-w-0 flex-1 rounded-[10px] border bg-white px-[14px] font-pretendard-regular text-[13px]"
                style={{
                  borderColor: 'rgba(0, 31, 97, 0.16)',
                  color: Colors.primary,
                }}
              />

              <Pressable
                disabled={actionLoading}
                className="h-11 items-center justify-center rounded-[10px] px-[18px] active:opacity-60 disabled:opacity-60"
                style={{
                  backgroundColor: Colors.primary,
                }}
                onPress={() => {
                  void handleSend();
                }}
              >
                <Text className="font-pretendard-semibold text-[12px] text-white">
                  요청
                </Text>
              </Pressable>
            </View>

            {(message || error) && (
              <Text
                className="mt-[2px] font-pretendard-regular text-[11px]"
                style={{ color: Colors.primaryMuted }}
              >
                {message ?? error}
              </Text>
            )}
          </View>

          <View
            className="h-px"
            style={{
              backgroundColor: 'rgba(0, 31, 97, 0.08)',
            }}
          />

          <View className="min-h-0 gap-3">
            <View className="flex-row items-center gap-[7px]">
              <Text
                className="font-pretendard-semibold text-[15px]"
                style={{ color: Colors.primary }}
              >
                내 친구
              </Text>

              <Text
                className="h-[22px] min-w-[22px] rounded-full bg-[#EEF3FA] px-[6px] text-center font-pretendard-medium text-[11px] leading-[22px]"
                style={{ color: Colors.primaryMuted }}
              >
                {friends.length}
              </Text>
            </View>

            <ScrollView
              className="min-h-0"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {loading ? (
                <View className="min-h-[90px] items-center justify-center rounded-[12px] bg-[#F8FAFD] p-5">
                  <Text
                    className="font-pretendard-regular text-[11px]"
                    style={{ color: MUTED_GRAY }}
                  >
                    친구 목록을 불러오는 중이에요.
                  </Text>
                </View>
              ) : friends.length === 0 ? (
                <View className="min-h-[90px] items-center justify-center rounded-[12px] bg-[#F8FAFD] p-5">
                  <Text
                    className="font-pretendard-semibold text-[13px]"
                    style={{ color: Colors.primary }}
                  >
                    아직 친구가 없어요.
                  </Text>

                  <Text
                    className="mt-1 text-center font-pretendard-regular text-[11px]"
                    style={{ color: MUTED_GRAY }}
                  >
                    위에서 이메일로 친구를 추가해 보세요.
                  </Text>
                </View>
              ) : (
                <View className="gap-[2px]">
                  {friends.map(friend => (
                    <View
                      key={friend.friendId}
                      className="min-h-[62px] flex-row items-center justify-between gap-3 py-2"
                    >
                      <View className="min-w-0 flex-1 flex-row items-center gap-3">
                        <View className="h-[42px] w-[42px] items-center justify-center rounded-full bg-[#EEF3FA]">
                          <Text
                            className="font-pretendard-semibold text-[14px]"
                            style={{ color: Colors.primaryMuted }}
                          >
                            {friend.nickname
                              ?.charAt(0)
                              .toUpperCase() || '?'}
                          </Text>
                        </View>

                        <View className="min-w-0 flex-1">
                          <Text
                            className="font-pretendard-semibold text-[13px]"
                            style={{ color: Colors.primary }}
                            numberOfLines={1}
                          >
                            {friend.nickname}
                          </Text>

                          <Text
                            className="mt-[3px] font-pretendard-regular text-[11px]"
                            style={{ color: MUTED_GRAY }}
                            numberOfLines={1}
                          >
                            {friend.email}
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        disabled={actionLoading}
                        className="h-8 items-center justify-center rounded-lg border bg-white px-3 active:opacity-60 disabled:opacity-60"
                        style={{
                          borderColor: 'rgba(175, 66, 66, 0.20)',
                        }}
                        onPress={() => {
                          void handleRemove(friend.friendId);
                        }}
                      >
                        <Text className="font-pretendard-medium text-[11px] text-[#A84848]">
                          삭제
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
