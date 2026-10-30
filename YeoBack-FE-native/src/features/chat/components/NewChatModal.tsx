import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  createDirectChat,
  createGroupChat,
  type ChatRoom,
} from '@/api/chat';

import {
  getFriends,
  type Friend,
} from '@/api/friends';

// =========================================================
// Types
// =========================================================

type Props = {
  visible: boolean;
  onClose: () => void;
  onCreated: (room: ChatRoom) => void;
};

type ChatMode = 'DIRECT' | 'GROUP';

// =========================================================
// Component
// =========================================================

export function NewChatModal({
  visible,
  onClose,
  onCreated,
}: Props) {
  const [mode, setMode] = useState<ChatMode>('DIRECT');

  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [groupName, setGroupName] = useState('');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // =========================================================
  // 친구 목록 불러오기
  // =========================================================

  useEffect(() => {
    if (!visible) {
      return;
    }

    let cancelled = false;

    setMode('DIRECT');
    setSelectedIds([]);
    setGroupName('');
    setSearch('');
    setError(null);
    setLoading(true);

    const load = async () => {
      try {
        const result = await getFriends();

        if (cancelled) {
          return;
        }

        setFriends(
          result.filter(
            (friend) => friend.status === 'ACCEPTED',
          ),
        );
      } catch (err) {
        console.error(
          '[NewChatModal] 친구 목록 조회 실패:',
          err,
        );

        if (!cancelled) {
          setError('친구 목록을 불러오지 못했습니다.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [visible]);

  // =========================================================
  // 친구 검색
  // =========================================================

  const filteredFriends = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return friends;
    }

    return friends.filter((friend) => {
      const nickname = friend.nickname.toLowerCase();
      const email = friend.email.toLowerCase();

      return (
        nickname.includes(keyword) ||
        email.includes(keyword)
      );
    });
  }, [friends, search]);

  // =========================================================
  // 친구 선택
  // =========================================================

  const toggleFriend = (friendId: number) => {
    setSelectedIds((previous) => {
      if (previous.includes(friendId)) {
        return previous.filter((id) => id !== friendId);
      }

      return [...previous, friendId];
    });
  };

  // =========================================================
  // 채팅방 생성
  // =========================================================

  const handleCreate = async (directFriend?: Friend) => {
    if (creating) {
      return;
    }

    const targets =
      mode === 'DIRECT'
        ? directFriend
          ? [directFriend]
          : []
        : friends.filter((friend) =>
            selectedIds.includes(friend.friendId),
          );

    if (targets.length === 0) {
      setError('채팅할 친구를 선택해 주세요.');
      return;
    }

    if (mode === 'GROUP' && !groupName.trim()) {
      setError('그룹 채팅방 이름을 입력해 주세요.');
      return;
    }

    const userIds: number[] = [];

    for (const friend of targets) {
      if (
        typeof friend.userId !== 'number' ||
        !Number.isInteger(friend.userId) ||
        friend.userId <= 0
      ) {
        setError(
          '친구 정보에 사용자 ID가 없습니다. 서버의 친구 응답에 userId가 필요합니다.',
        );
        return;
      }

      userIds.push(friend.userId);
    }

    setCreating(true);
    setError(null);

    try {
      let room: ChatRoom;

      if (mode === 'DIRECT') {
        room = await createDirectChat(userIds[0]);
      } else {
        room = await createGroupChat(
          groupName.trim(),
          userIds,
        );
      }

      onCreated(room);
    } catch (err) {
      console.error(
        '[NewChatModal] 채팅방 생성 실패:',
        err,
      );

      setError('채팅방을 생성하지 못했습니다.');
    } finally {
      setCreating(false);
    }
  };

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
          justifyContent: 'center',
          alignItems: 'center',
          padding: 16,
          backgroundColor: 'rgba(15,23,42,0.35)',
        }}
      >
        {/* 배경 클릭 시 닫기 */}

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

        {/* 모달 본체 */}

        <View
          style={{
            width: '100%',
            maxWidth: 430,
            maxHeight: '85%',
            padding: 20,
            borderRadius: 18,
            backgroundColor: '#FFFFFF',
          }}
        >
          {/* 헤더 */}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 18,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: '700',
                color: '#253449',
              }}
            >
              새 채팅
            </Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="새 채팅 닫기"
            >
              <Text
                style={{
                  fontSize: 25,
                  color: '#64748B',
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          {/* 채팅 종류 선택 */}

          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              marginBottom: 14,
            }}
          >
            {(
              [
                { key: 'DIRECT', label: '1:1 채팅' },
                { key: 'GROUP', label: '그룹 채팅' },
              ] as const
            ).map((item) => (
              <Pressable
                key={item.key}
                onPress={() => {
                  setMode(item.key);
                  setSelectedIds([]);
                  setError(null);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 11,
                  borderRadius: 10,
                  alignItems: 'center',
                  backgroundColor:
                    mode === item.key
                      ? '#DCEBFA'
                      : '#F3F5F8',
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color:
                      mode === item.key
                        ? '#25558C'
                        : '#66758A',
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* 그룹 채팅방 이름 */}

          {mode === 'GROUP' && (
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="그룹 채팅방 이름"
              placeholderTextColor="#94A3B8"
              style={{
                borderWidth: 1,
                borderColor: '#E0E7EF',
                borderRadius: 10,
                padding: 11,
                marginBottom: 10,
                color: '#253449',
              }}
            />
          )}

          {/* 친구 검색 */}

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="친구 검색"
            placeholderTextColor="#94A3B8"
            style={{
              borderWidth: 1,
              borderColor: '#E0E7EF',
              borderRadius: 10,
              padding: 11,
              marginBottom: 12,
              color: '#253449',
            }}
          />

          {/* 오류 */}

          {error && (
            <Text
              style={{
                color: '#BE123C',
                fontSize: 12,
                marginBottom: 10,
              }}
            >
              {error}
            </Text>
          )}

          {/* 친구 목록 */}

          <ScrollView
            style={{
              maxHeight: 350,
            }}
            keyboardShouldPersistTaps="handled"
          >
            {loading ? (
              <ActivityIndicator color="#6A9DD2" />
            ) : filteredFriends.length === 0 ? (
              <Text
                style={{
                  padding: 18,
                  textAlign: 'center',
                  color: '#64748B',
                }}
              >
                선택할 친구가 없습니다.
              </Text>
            ) : (
              filteredFriends.map((friend) => {
                const checked = selectedIds.includes(
                  friend.friendId,
                );

                return (
                  <Pressable
                    key={friend.friendId}
                    disabled={creating}
                    onPress={() => {
                      if (mode === 'DIRECT') {
                        void handleCreate(friend);
                      } else {
                        toggleFriend(friend.friendId);
                      }
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      paddingVertical: 14,
                      borderBottomWidth: 1,
                      borderBottomColor: '#F1F4F8',
                      opacity: creating ? 0.6 : 1,
                    }}
                  >
                    {/* 프로필 */}

                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: '#EAF2FC',
                        justifyContent: 'center',
                        alignItems: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {friend.profileImage ? (
                        <Image
                          source={{
                            uri: friend.profileImage,
                          }}
                          style={{
                            width: 40,
                            height: 40,
                          }}
                        />
                      ) : (
                        <Text
                          style={{
                            color: '#4777AC',
                            fontWeight: '700',
                          }}
                        >
                          {friend.nickname?.charAt(0) || '?'}
                        </Text>
                      )}
                    </View>

                    {/* 이름 */}

                    <View
                      style={{
                        flex: 1,
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{
                          color: '#253449',
                          fontWeight: '600',
                        }}
                      >
                        {friend.nickname}
                      </Text>

                      <Text
                        numberOfLines={1}
                        style={{
                          color: '#94A3B8',
                          fontSize: 12,
                          marginTop: 3,
                        }}
                      >
                        {friend.email}
                      </Text>
                    </View>

                    {/* 선택 상태 */}

                    <Text
                      style={{
                        color: '#4777AC',
                        fontWeight: '600',
                      }}
                    >
                      {mode === 'DIRECT'
                        ? '채팅'
                        : checked
                          ? '✓'
                          : '○'}
                    </Text>
                  </Pressable>
                );
              })
            )}
          </ScrollView>

          {/* 그룹 채팅 생성 */}

          {mode === 'GROUP' && (
            <Pressable
              disabled={
                creating ||
                selectedIds.length === 0 ||
                !groupName.trim()
              }
              onPress={() => {
                void handleCreate();
              }}
              style={{
                marginTop: 14,
                padding: 14,
                borderRadius: 10,
                alignItems: 'center',
                backgroundColor: '#6A9DD2',
                opacity:
                  creating ||
                  selectedIds.length === 0 ||
                  !groupName.trim()
                    ? 0.5
                    : 1,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontWeight: '700',
                }}
              >
                {creating
                  ? '생성 중...'
                  : `그룹 채팅 만들기 (${selectedIds.length}명)`}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default NewChatModal;