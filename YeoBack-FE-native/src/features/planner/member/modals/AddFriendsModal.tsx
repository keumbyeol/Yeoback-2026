
import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';

import {
  CopyIcon,
  EnvelopeIcon,
  LinkIcon,
  PersonPlusIcon,
} from '@/features/global/wishlist/components/icons';

import { FriendSuggestionCard } from '@/features/planner/member/components/FriendSuggestionCard';
import { MemberRow } from '@/features/planner/member/components/MemberRow';
import { Colors } from '@/constants/theme';

type AddFriendsModalProps = {
  visible: boolean;
  onClose: () => void;
};

const recentFriends = [
  {
    name: '김동양',
    email: 'dongyang@gmail.com',
    color: '#D9C9B8',
  },
  {
    name: '이미래',
    email: 'leemr@gmail.com',
    color: '#E3C9CE',
  },
  {
    name: '박주하',
    email: 'juha0808@gmail.com',
    color: '#C9B8A6',
  },
];

const members = [
  {
    name: '나',
    email: 'thisismyaccount@gmail.com',
    color: '#D9D9D9',
    isOwner: true,
  },
  {
    name: '신희경',
    email: 'shinhee@gmail.com',
    color: '#E5CBAE',
  },
  {
    name: '이지성',
    email: 'Leejisung@gmail.com',
    color: '#8FC2CF',
  },
];

function FakeQrCode({ size = 60 }: { size?: number }) {
  const cells = [
    [1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0],
    [1, 1, 1, 0, 1],
    [0, 0, 0, 1, 0],
    [1, 0, 1, 1, 1],
  ];

  const cell = size / cells.length;

  return (
    <View
      className="overflow-hidden rounded bg-white"
      style={{
        width: size,
        height: size,
      }}
    >
      {cells.map((row, rowIndex) =>
        row.map((on, columnIndex) =>
          on ? (
            <View
              key={`${rowIndex}-${columnIndex}`}
              className="absolute bg-[#173C76]"
              style={{
                left: columnIndex * cell,
                top: rowIndex * cell,
                width: cell,
                height: cell,
              }}
            />
          ) : null,
        ),
      )}
    </View>
  );
}

export default function AddFriendsModal({
  visible,
  onClose,
}: AddFriendsModalProps) {
  const { width, height } = useWindowDimensions();

  const isMobile = width < 540;

  const modalWidth = Math.min(
    503,
    Math.max(0, width - 32),
  );

  const modalMaxHeight = Math.max(
    0,
    height - 48,
  );

  const [emailInput, setEmailInput] = useState('');
  const [invited, setInvited] = useState<Set<string>>(
    new Set(),
  );

  const toggleInvited = (email: string) => {
    setInvited((previous) => {
      const next = new Set(previous);

      if (next.has(email)) {
        next.delete(email);
      } else {
        next.add(email);
      }

      return next;
    });
  };

  const handleAddEmail = () => {
    const email = emailInput.trim();

    if (!email) {
      return;
    }

    // TODO: 이메일 일행 초대 API 연결
    // 현재는 기존 화면과 동일하게 입력값만 초기화
    setEmailInput('');
  };

  const blurStyle: ViewStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        } as ViewStyle)
      : {};

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1">
        <View
          pointerEvents="none"
          className="absolute inset-0"
          style={blurStyle}
        />

        <Pressable
          onPress={onClose}
          className="absolute inset-0"
          accessibilityRole="button"
          accessibilityLabel="일행 추가 모달 닫기"
        />

        <View
          pointerEvents="box-none"
          className="flex-1 items-center justify-center px-4 py-6"
        >
          <View
            className="w-full overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white"
            style={{
              width: modalWidth,
              maxHeight: modalMaxHeight,
              boxShadow:
                '0px 8px 28px rgba(20, 45, 80, 0.12)',
              elevation: 8,
            }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                paddingHorizontal: isMobile ? 20 : 32,
                paddingTop: isMobile ? 22 : 28,
                paddingBottom: 28,
              }}
            >
              {/* 헤더 */}
              <View className="flex-row items-center justify-between">
                <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
                  <PersonPlusIcon
                    size={26}
                    color={Colors.primary}
                  />

                  <Text
                    className="font-pretendard-bold text-[22px]"
                    style={{ color: Colors.primary }}
                  >
                    일행 추가
                  </Text>
                </View>

                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="닫기"
                  hitSlop={10}
                  className="h-8 w-8 items-center justify-center rounded-full active:bg-[#EEF2F7]"
                >
                  <Text className="font-pretendard text-[26px] leading-[30px] text-[#7185A1]">
                    ×
                  </Text>
                </Pressable>
              </View>

              <View className="mb-6 mt-5 h-px w-full bg-[#E5E9EF]" />

              {/* 이메일 초대 */}
              <View className="w-full flex-row items-center gap-3">
                <View className="h-[46px] min-w-0 flex-1 flex-row items-center gap-2.5 rounded-[10px] border border-[#BBD1F5] bg-white px-3.5">
                  <EnvelopeIcon
                    size={16}
                    color={Colors.primaryMuted}
                  />

                  <TextInput
                    value={emailInput}
                    onChangeText={setEmailInput}
                    onSubmitEditing={handleAddEmail}
                    placeholder="이메일로 일행을 추가해 보세요"
                    placeholderTextColor={Colors.primaryMuted}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoCorrect={false}
                    className="h-full min-w-0 flex-1 font-pretendard text-[14px]"
                    style={{
                      color: Colors.primary,
                    }}
                  />
                </View>

                <Pressable
                  onPress={handleAddEmail}
                  accessibilityRole="button"
                  accessibilityLabel="이메일로 일행 추가"
                  className="h-[46px] w-[76px] shrink-0 items-center justify-center rounded-[10px] bg-[#173C76] active:opacity-80"
                >
                  <Text className="font-pretendard-medium text-[15px] text-white">
                    추가
                  </Text>
                </Pressable>
              </View>

              {/* 초대 링크 */}
              <View className="mt-[18px] w-full rounded-[14px] bg-[#E9F0FF] p-4">
                <View className="flex-row items-start gap-3">
                  <View className="min-w-0 flex-1">
                    <View className="flex-row items-center gap-2">
                      <LinkIcon
                        size={17}
                        color={Colors.primary}
                      />

                      <Text
                        className="font-pretendard-bold text-[16px]"
                        style={{ color: Colors.primary }}
                      >
                        초대 링크 공유
                      </Text>
                    </View>

                    <Text
                      className="mt-2 font-pretendard text-[12px] leading-[18px]"
                      style={{
                        color: Colors.primaryMuted,
                      }}
                    >
                      링크를 복사하거나 QR을 공유하여 일행을 추가하세요.
                    </Text>
                  </View>

                  <View className="shrink-0">
                    <FakeQrCode
                      size={isMobile ? 48 : 60}
                    />
                  </View>
                </View>

                <View className="mt-4 flex-row items-center gap-2">
                  <Text
                    numberOfLines={1}
                    className="min-w-0 flex-1 font-pretendard text-[13px] underline"
                    style={{
                      color: Colors.primary,
                    }}
                  >
                    https://yeoback.com/share/test
                  </Text>

                  <View className="h-7 w-7 shrink-0 items-center justify-center">
                    <CopyIcon
                      size={16}
                      color={Colors.primary}
                    />
                  </View>
                </View>
              </View>

              {/* 최근 일행 */}
              <View className="mb-3 mt-6 flex-row items-center justify-between gap-3">
                <Text
                  className="font-pretendard-bold text-[18px]"
                  style={{ color: Colors.primary }}
                >
                  최근 일행
                </Text>

                <Pressable
                  accessibilityRole="button"
                  className="px-1 py-1"
                >
                  <Text
                    className="font-pretendard text-[13px]"
                    style={{
                      color: Colors.primaryMuted,
                    }}
                  >
                    더보기 +
                  </Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                nestedScrollEnabled
                contentContainerStyle={{
                  gap: 8,
                  paddingVertical: 2,
                }}
              >
                {recentFriends.map((friend) => (
                  <View
                    key={friend.email}
                    className="relative shrink-0"
                    style={{ width: 141 }}
                  >
                    <FriendSuggestionCard
                      name={friend.name}
                      email={friend.email}
                      avatarColor={friend.color}
                      width={141}
                      onPress={() =>
                        toggleInvited(friend.email)
                      }
                    />

                    {invited.has(friend.email) && (
                      <View className="pointer-events-none absolute right-1.5 top-1.5 h-[18px] w-[18px] items-center justify-center rounded-full bg-[#173C76]">
                        <Text className="font-pretendard-semibold text-[10px] text-white">
                          ✓
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </ScrollView>

              {/* 현재 일행 */}
              <View className="mb-3 mt-6 flex-row items-center justify-between gap-3">
                <Text
                  className="min-w-0 flex-1 font-pretendard-bold text-[18px]"
                  style={{ color: Colors.primary }}
                >
                  현재 함께하는 일행
                </Text>

                <Pressable
                  accessibilityRole="button"
                  className="shrink-0 px-1 py-1"
                >
                  <Text
                    className="font-pretendard text-[13px]"
                    style={{
                      color: Colors.primaryMuted,
                    }}
                  >
                    더보기 +
                  </Text>
                </Pressable>
              </View>

              <View className="w-full overflow-hidden rounded-[10px] border border-[#BBD1F5]">
                {members.map((member, index) => (
                  <View key={member.email} className="w-full">
                    <MemberRow
                      name={member.name}
                      email={member.email}
                      avatarColor={member.color}
                      isOwner={member.isOwner}
                      width={isMobile ? modalWidth - 42 : 437}
                      height={56}
                    />

                    {index < members.length - 1 && (
                      <View className="mx-3.5 h-px bg-[#E5E9EF]" />
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}
