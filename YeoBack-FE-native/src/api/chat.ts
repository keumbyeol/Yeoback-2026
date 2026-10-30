import { apiClient } from '@/api/client';

// =====================================================
// Types
// =====================================================

export type ChatRoomType = 'DIRECT' | 'GROUP' | 'PLANNER';

export interface ChatUser {
  userId: number;
  nickname: string;
  profileImage: string | null;
}

export interface ChatMessage {
  messageId: number;
  roomId: number;
  senderId: number;
  senderNickname: string;
  content: string;
  createdAt: string;
}

export interface ChatRoom {
  roomId: number;
  type: ChatRoomType;
  name: string | null;
  plannerId: number | null;
  members: ChatUser[];
  lastMessage: ChatMessage | null;
}

export interface ChatPresence {
  roomId: number;
  onlineCount: number;
  otherOnline: boolean;
}

export interface ChatUnreadCount {
  unreadCount: number;
}

export interface ChatRoomReadResponse {
  roomId: number;
  unreadCount: number;
}

export interface ChatRoomUnreadCount {
  roomId: number;
  unreadCount: number;
}

// =====================================================
// 채팅방 API
// =====================================================

// 내 채팅방 목록
export async function getChatRooms(): Promise<ChatRoom[]> {
  const response = await apiClient.get<ChatRoom[]>('/api/chat/rooms');
  return response.data;
}

// 채팅방 상세 조회
export async function getChatRoom(roomId: number): Promise<ChatRoom> {
  const response = await apiClient.get<ChatRoom>(
    `/api/chat/rooms/${roomId}`
  );

  return response.data;
}

// 친구와 1:1 채팅방 생성 또는 조회
export async function createDirectChat(
  userId: number
): Promise<ChatRoom> {
  const response = await apiClient.post<ChatRoom>(
    `/api/chat/direct/${userId}`
  );

  return response.data;
}

// 그룹 채팅방 생성
export async function createGroupChat(
  roomName: string,
  userIds: number[]
): Promise<ChatRoom> {
  const response = await apiClient.post<ChatRoom>(
    '/api/chat/groups',
    { roomName, userIds }
  );

  return response.data;
}

// 플래너 채팅방 생성 또는 조회
export async function getOrCreatePlannerChat(
  plannerId: number
): Promise<ChatRoom> {
  const response = await apiClient.post<ChatRoom>(
    `/api/chat/planners/${plannerId}`
  );

  return response.data;
}

// 채팅방 이름 변경
export async function renameChatRoom(
  roomId: number,
  name: string
): Promise<ChatRoom> {
  const response = await apiClient.patch<ChatRoom>(
    `/api/chat/rooms/${roomId}/name`,
    { name }
  );

  return response.data;
}

// =====================================================
// 메시지 API
// =====================================================

// 메시지 내역 조회
export async function getChatMessages(
  roomId: number,
  before?: number,
  size = 30
): Promise<ChatMessage[]> {
  const response = await apiClient.get<ChatMessage[]>(
    `/api/chat/rooms/${roomId}/messages`,
    {
      params: {
        ...(before !== undefined ? { before } : {}),
        size,
      },
    }
  );

  return response.data;
}

// 메시지 전송
export async function sendChatMessage(
  roomId: number,
  content: string
): Promise<ChatMessage> {
  const response = await apiClient.post<ChatMessage>(
    `/api/chat/rooms/${roomId}/messages`,
    { content }
  );

  return response.data;
}

// =====================================================
// 안 읽은 메시지 API
// =====================================================

// 전체 채팅방의 안 읽은 메시지 수
export async function getChatUnreadCount(): Promise<number> {
  const response = await apiClient.get<ChatUnreadCount>(
    '/api/chat/unread-count'
  );

  return response.data.unreadCount;
}

// 추가: 채팅방별 안 읽은 메시지 수
export async function getChatRoomUnreadCounts(): Promise<
  ChatRoomUnreadCount[]
> {
  const response = await apiClient.get<ChatRoomUnreadCount[]>(
    '/api/chat/rooms/unread-counts'
  );

  return response.data;
}

// 특정 채팅방의 메시지 읽음 처리
export async function markChatRoomRead(
  roomId: number
): Promise<ChatRoomReadResponse> {
  const response = await apiClient.patch<ChatRoomReadResponse>(
    `/api/chat/rooms/${roomId}/read`
  );

  return response.data;
}

// =====================================================
// 채팅방 접속 상태 API
// =====================================================

export async function getChatPresence(
  roomId: number
): Promise<ChatPresence> {
  const response = await apiClient.get<ChatPresence>(
    `/api/chat/rooms/${roomId}/presence`
  );

  return response.data;
}

// =====================================================
// 채팅방 멤버 관리 API
// =====================================================

// 그룹 채팅방에 친구 초대
export async function inviteChatMembers(
  roomId: number,
  userIds: number[]
): Promise<ChatRoom> {
  const response = await apiClient.post<ChatRoom>(
    '/api/chat/rooms/' + roomId + '/members',
    { userIds }
  );

  return response.data;
}

// 일반 채팅방 나가기
export async function leaveChatRoom(roomId: number): Promise<void> {
  await apiClient.delete(
    `/api/chat/rooms/${roomId}/members/me`
  );
}