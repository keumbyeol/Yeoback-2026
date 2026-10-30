import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  getChatPresence,
  getChatRooms,
  getChatRoomUnreadCounts,
  type ChatRoom,
} from '@/api/chat';

import { ChatRoomModal } from './ChatRoomModal';
import { NewChatModal } from './NewChatModal';

// =========================================================
// Types
// =========================================================

export type ChatRoomListItem = {
  roomId: number;
  title: string;

  type: 'DIRECT' | 'GROUP' | 'PLANNER';

  lastMessage?: string | null;

  onlineCount?: number;
  otherOnline?: boolean;
};

type Filter = 'ALL' | ChatRoomListItem['type'];

type Props = {
  visible: boolean;
  onClose: () => void;

  rooms?: ChatRoomListItem[];
  loading?: boolean;

  onSelectRoom?: (room: ChatRoomListItem) => void;
  onCreateChat?: () => void;

  currentUserId?: number;
  currentUserEmail?: string | null;

  onUnreadChange?: () => void | Promise<void>;
};

// =========================================================
// Constants
// =========================================================

const filters: {
  key: Filter;
  label: string;
}[] = [
  { key: 'ALL', label: '전체' },
  { key: 'DIRECT', label: '1:1' },
  { key: 'GROUP', label: '그룹' },
  { key: 'PLANNER', label: '플래너' },
];

const UNREAD_REFRESH_INTERVAL = 5000;

// =========================================================
// API 채팅방 → 목록 항목
// =========================================================

function convertRoom(
  room: ChatRoom,
  currentUserId?: number,
): ChatRoomListItem {
  let title = room.name?.trim() || '';

  if (room.type === 'DIRECT') {
    if (currentUserId !== undefined) {
      const other = room.members.find(
        (member) => member.userId !== currentUserId,
      );

      title = other?.nickname || title;
    }

    if (!title) {
      title =
        room.members.map((member) => member.nickname).join(', ') ||
        '1:1 채팅';
    }
  }

  if (!title) {
    title =
      room.type === 'GROUP'
        ? '그룹 채팅'
        : '플래너 채팅';
  }

  return {
    roomId: room.roomId,
    title,
    type: room.type,
    lastMessage: room.lastMessage?.content ?? null,
  };
}

// =========================================================
// Component
// =========================================================

export function ChatRoomListModal({
  visible,
  onClose,
  rooms,
  loading: externalLoading = false,
  onSelectRoom,
  onCreateChat,
  currentUserId,
  currentUserEmail,
  onUnreadChange,
}: Props) {
  const { height } = useWindowDimensions();

  const [filter, setFilter] = useState<Filter>('ALL');
  const [query, setQuery] = useState('');

  const [apiRooms, setApiRooms] =
    useState<ChatRoomListItem[]>([]);

  const [apiLoading, setApiLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [selectedRoom, setSelectedRoom] =
    useState<ChatRoomListItem | null>(null);

  const [newChatOpen, setNewChatOpen] = useState(false);

  // =========================================================
  // 추가: 채팅방별 안 읽은 메시지 개수
  // =========================================================

  const [roomUnreadCounts, setRoomUnreadCounts] =
    useState<Record<number, number>>({});

  // 비동기 조회 결과가 뒤늦게 도착해
  // 최신 상태를 덮어쓰지 않도록 요청 순서 관리
  const unreadRequestRef = useRef(0);

  // =========================================================
  // 채팅방 목록 조회
  // =========================================================

  const fetchRooms = useCallback(async () => {
    setApiLoading(true);
    setError(null);

    try {
      const data = await getChatRooms();

      const converted = data.map((room) =>
        convertRoom(room, currentUserId),
      );

      // 접속 상태 조회 실패는 목록 조회 실패로 취급하지 않음
      const statuses = await Promise.allSettled(
        converted.map((room) =>
          getChatPresence(room.roomId),
        ),
      );

      const nextRooms = converted.map((room, index) => {
        const result = statuses[index];

        if (result.status !== 'fulfilled') {
          return room;
        }

        return {
          ...room,
          onlineCount: result.value.onlineCount,
          otherOnline: result.value.otherOnline,
        };
      });

      setApiRooms(nextRooms);
    } catch (err) {
      console.error(
        '[ChatRoomListModal] 채팅방 목록 조회 실패:',
        err,
      );

      setError('채팅방 목록을 불러오지 못했습니다.');
    } finally {
      setApiLoading(false);
    }
  }, [currentUserId]);

  // =========================================================
  // 추가: 채팅방별 안 읽은 메시지 개수 조회
  // =========================================================

  const fetchUnreadCounts = useCallback(async () => {
    const requestId = ++unreadRequestRef.current;

    try {
      const data = await getChatRoomUnreadCounts();

      if (requestId !== unreadRequestRef.current) {
        return;
      }

      const nextCounts: Record<number, number> = {};

      data.forEach((item) => {
        nextCounts[item.roomId] = Math.max(
          0,
          Number(item.unreadCount) || 0,
        );
      });

      setRoomUnreadCounts(nextCounts);
    } catch (err) {
      console.error(
        '[ChatRoomListModal] 안 읽은 메시지 조회 실패:',
        err,
      );
    }
  }, []);

  // =========================================================
  // 모달 열릴 때 목록 갱신
  // =========================================================

  useEffect(() => {
    if (!visible || rooms !== undefined) {
      return;
    }

    void fetchRooms();
  }, [visible, rooms, fetchRooms]);

  // =========================================================
  // 추가: 모달이 열려 있는 동안 개수 갱신
  // =========================================================

  useEffect(() => {
    if (!visible) {
      unreadRequestRef.current += 1;
      return;
    }

    void fetchUnreadCounts();

    const timer = setInterval(() => {
      // 채팅방 내부에 들어간 동안에는
      // 해당 방의 읽음 처리를 useChatRoom에서 담당
      if (selectedRoom === null && !newChatOpen) {
        void fetchUnreadCounts();
      }
    }, UNREAD_REFRESH_INTERVAL);

    return () => {
      clearInterval(timer);
      unreadRequestRef.current += 1;
    };
  }, [
    visible,
    selectedRoom,
    newChatOpen,
    fetchUnreadCounts,
  ]);

  // =========================================================
  // 필터링
  // =========================================================

  const displayedRooms = rooms ?? apiRooms;

  const filteredRooms = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return displayedRooms.filter((room) => {
      const matchesFilter =
        filter === 'ALL' || room.type === filter;

      const matchesSearch =
        room.title.toLowerCase().includes(keyword);

      return matchesFilter && matchesSearch;
    });
  }, [displayedRooms, filter, query]);

  // =========================================================
  // 기존 채팅방 열기
  // =========================================================

  const openRoom = (room: ChatRoomListItem) => {
    setSelectedRoom(room);
    onSelectRoom?.(room);
  };

  // =========================================================
  // 채팅방 닫기
  // =========================================================

  const closeRoom = () => {
    setSelectedRoom(null);

    if (rooms === undefined) {
      void fetchRooms();
    }

    void fetchUnreadCounts();
    void onUnreadChange?.();
  };

  // =========================================================
  // 전체 닫기
  // =========================================================

  const closeAll = () => {
    setNewChatOpen(false);
    setSelectedRoom(null);

    void onUnreadChange?.();

    onClose();
  };

  // =========================================================
  // 새 채팅방 생성 완료
  // =========================================================

  const handleCreated = (room: ChatRoom) => {
    setNewChatOpen(false);

    // 생성된 채팅방으로 즉시 이동
    setSelectedRoom(
      convertRoom(room, currentUserId),
    );

    if (rooms === undefined) {
      void fetchRooms();
    }

    void fetchUnreadCounts();
    void onUnreadChange?.();
  };

  // =========================================================
  // 추가: 채팅방에서 읽음 상태 변경
  // =========================================================

  const handleUnreadChange = useCallback(() => {
    void fetchUnreadCounts();
    void onUnreadChange?.();
  }, [fetchUnreadCounts, onUnreadChange]);

  // =========================================================
  // 추가: 채팅방별 숫자 배지
  // =========================================================

  const renderUnreadBadge = (roomId: number) => {
    const count = roomUnreadCounts[roomId] ?? 0;

    if (count <= 0) {
      return null;
    }

    const badgeText =
      count >= 100 ? '99+' : String(count);

    return (
      <View
        style={{
          minWidth: count >= 100 ? 32 : 22,
          height: 22,
          paddingHorizontal: 6,
          borderRadius: 11,
          backgroundColor: '#EF4444',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 8,
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: '700',
            lineHeight: 15,
          }}
        >
          {badgeText}
        </Text>
      </View>
    );
  };

  // =========================================================
  // Render
  // =========================================================

  return (
    <>
      {/* =====================================================
          채팅방 목록 모달
      ===================================================== */}

      <Modal
        visible={
          visible &&
          selectedRoom === null &&
          !newChatOpen
        }
        transparent
        animationType="fade"
        onRequestClose={closeAll}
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
          {/* 배경 */}

          <Pressable
            onPress={closeAll}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          />

          {/* 목록 */}

          <View
            style={{
              width: '100%',
              maxWidth: 440,
              height: Math.max(
                280,
                Math.min(height - 40, 650),
              ),
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              overflow: 'hidden',
            }}
          >
            {/* 헤더 */}

            <View
              style={{
                padding: 18,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottomWidth: 1,
                borderBottomColor: '#E8EEF3',
              }}
            >
              <Text
                style={{
                  fontSize: 21,
                  fontWeight: '700',
                  color: '#253449',
                }}
              >
                채팅
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                {/* 새로고침 */}

                <Pressable
                  onPress={() => {
                    if (rooms === undefined) {
                      void fetchRooms();
                    }

                    void fetchUnreadCounts();
                    void onUnreadChange?.();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="채팅방 목록 새로고침"
                >
                  <Ionicons
                    name="refresh-outline"
                    size={21}
                    color="#66758A"
                  />
                </Pressable>

                {/* 닫기 */}

                <Pressable
                  onPress={closeAll}
                  accessibilityRole="button"
                  accessibilityLabel="채팅 목록 닫기"
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color="#253449"
                  />
                </Pressable>
              </View>
            </View>

            {/* =====================================================
                필터 / 검색
            ===================================================== */}

            <View
              style={{
                padding: 14,
                gap: 12,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                {filters.map((item) => (
                  <Pressable
                    key={item.key}
                    onPress={() => {
                      setFilter(item.key);
                    }}
                    style={{
                      borderRadius: 20,
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      backgroundColor:
                        filter === item.key
                          ? '#DCEBFF'
                          : '#F4F6F8',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        color:
                          filter === item.key
                            ? '#25558C'
                            : '#66758A',
                      }}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="채팅방 검색"
                placeholderTextColor="#94A0AF"
                style={{
                  backgroundColor: '#F4F6F8',
                  borderRadius: 12,
                  padding: 12,
                  color: '#253449',
                }}
              />
            </View>

            {/* =====================================================
                채팅방 목록
            ===================================================== */}

            <ScrollView
              style={{
                flex: 1,
              }}
              contentContainerStyle={{
                flexGrow: 1,
              }}
              keyboardShouldPersistTaps="handled"
            >
              {externalLoading ||
              (rooms === undefined && apiLoading) ? (
                <ActivityIndicator
                  style={{
                    marginTop: 60,
                  }}
                  color="#6A9DD2"
                />
              ) : error && rooms === undefined ? (
                <Text
                  style={{
                    padding: 24,
                    textAlign: 'center',
                    color: '#BE123C',
                  }}
                >
                  {error}
                </Text>
              ) : filteredRooms.length === 0 ? (
                <Text
                  style={{
                    padding: 36,
                    textAlign: 'center',
                    color: '#8B99A9',
                  }}
                >
                  채팅방이 없습니다.
                </Text>
              ) : (
                filteredRooms.map((room) => {
                  const online =
                    room.type === 'DIRECT'
                      ? Boolean(room.otherOnline)
                      : (room.onlineCount ?? 0) > 0;

                  return (
                    <Pressable
                      key={room.roomId}
                      onPress={() => {
                        openRoom(room);
                      }}
                      style={{
                        paddingHorizontal: 18,
                        paddingVertical: 15,
                        borderBottomWidth: 1,
                        borderBottomColor: '#F1F3F6',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      {/* 채팅방 아이콘 */}

                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          backgroundColor: '#EAF2FC',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name={
                            room.type === 'DIRECT'
                              ? 'person-outline'
                              : room.type === 'PLANNER'
                                ? 'map-outline'
                                : 'people-outline'
                          }
                          size={22}
                          color="#5785B5"
                        />
                      </View>

                      {/* 채팅방 정보 */}

                      <View
                        style={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <Text
                            numberOfLines={1}
                            style={{
                              flex: 1,
                              fontWeight: '600',
                              color: '#253449',
                              fontSize: 15,
                            }}
                          >
                            {room.title}
                          </Text>

                          {online && (
                            <Text
                              style={{
                                fontSize: 11,
                                color: '#38A878',
                              }}
                            >
                              {room.type === 'DIRECT'
                                ? '● 접속 중'
                                : `● ${room.onlineCount ?? 0}명 접속 중`}
                            </Text>
                          )}
                        </View>

                        <Text
                          numberOfLines={1}
                          style={{
                            fontSize: 12,
                            marginTop: 5,
                            color: '#8B99A9',
                          }}
                        >
                          {room.lastMessage ||
                            '아직 메시지가 없습니다.'}
                        </Text>
                      </View>

                      {/* =========================================
                          추가: 채팅방별 안 읽은 메시지 숫자
                      ========================================= */}

                      {renderUnreadBadge(room.roomId)}
                    </Pressable>
                  );
                })
              )}
            </ScrollView>

            {/* =====================================================
                새 채팅 버튼
            ===================================================== */}

            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: '#E8EEF3',
                padding: 14,
                alignItems: 'flex-end',
              }}
            >
              <Pressable
                onPress={() => {
                  setNewChatOpen(true);
                  onCreateChat?.();
                }}
                accessibilityRole="button"
                accessibilityLabel="새 채팅 시작"
                style={{
                  paddingHorizontal: 18,
                  paddingVertical: 12,
                  borderRadius: 12,
                  backgroundColor: '#6A9DD2',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Ionicons
                  name="add"
                  size={18}
                  color="#FFFFFF"
                />

                <Text
                  style={{
                    color: '#FFFFFF',
                    fontWeight: '600',
                  }}
                >
                  새 채팅
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* =====================================================
          새 채팅 생성 모달
      ===================================================== */}

      <NewChatModal
        visible={visible && newChatOpen}
        onClose={() => {
          setNewChatOpen(false);
        }}
        onCreated={handleCreated}
      />

      {/* =====================================================
          선택한 채팅방
      ===================================================== */}

      <ChatRoomModal
        visible={
          visible &&
          selectedRoom !== null
        }
        roomId={selectedRoom?.roomId ?? null}
        roomName={selectedRoom?.title ?? '채팅방'}
        currentUserId={currentUserId}
        currentUserEmail={currentUserEmail}
        onUnreadChange={handleUnreadChange}
        onClose={closeRoom}
      />
    </>
  );
}

export default ChatRoomListModal;