
import axios from 'axios';
import * as Clipboard from 'expo-clipboard';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { getPlanner } from '@/api/planner';

import {
  type Friend,
  getFriends,
} from '@/api/friends';

import {
  getPlannerMembers,
  inviteFriendToPlanner,
  inviteEmailToPlanner,
  type PlannerMember,
  removePlannerMember,
} from '@/api/companion';

type CompanionModalProps = {
  visible: boolean;
  onClose: () => void;
  plannerId: number;
};

export default function CompanionModal({
  visible,
  onClose,
  plannerId,
}: CompanionModalProps) {
  // =========================================================
  // State
  // =========================================================

  // 이메일 초대 전용 입력값
  const [inviteEmailInput, setInviteEmailInput] =
    useState('');

  // 친구 검색 전용 입력값
  const [friendSearchInput, setFriendSearchInput] =
    useState('');

  const [inviteCode, setInviteCode] = useState('');
  const [codeLoading, setCodeLoading] = useState(false);

  const [friends, setFriends] = useState<Friend[]>([]);
  const [companions, setCompanions] =
    useState<PlannerMember[]>([]);

  const [loading, setLoading] = useState(false);

  const [invitingEmail, setInvitingEmail] =
    useState<string | null>(null);

  const [sendingEmailInvite, setSendingEmailInvite] =
    useState(false);

  const [removingMemberId, setRemovingMemberId] =
    useState<number | null>(null);

  const [hoveredFriendId, setHoveredFriendId] =
    useState<number | null>(null);

  // =========================================================
  // Toast
  // =========================================================

  const [toastMessage, setToastMessage] = useState('');

  const toastOpacity = useRef(
    new Animated.Value(0),
  ).current;

  const toastTranslateY = useRef(
    new Animated.Value(-8),
  ).current;

  const toastTimerRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const showToast = useCallback(
    (message: string) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }

      setToastMessage(message);

      toastOpacity.setValue(0);
      toastTranslateY.setValue(-8);

      Animated.parallel([
        Animated.timing(toastOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(toastTranslateY, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();

      toastTimerRef.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(toastOpacity, {
            toValue: 0,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.timing(toastTranslateY, {
            toValue: -5,
            duration: 180,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setToastMessage('');
        });
      }, 3000);
    },
    [toastOpacity, toastTranslateY],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // =========================================================
  // Data Loading
  // =========================================================

  const loadData = useCallback(async () => {
    setLoading(true);
    setInviteCode('');

    if (plannerId) {
      setCodeLoading(true);

      try {
        const planner = await getPlanner(plannerId);

        setInviteCode(planner.inviteCode ?? '');
      } catch (error) {
        showToast('초대 코드를 불러오지 못했습니다.');
      } finally {
        setCodeLoading(false);
      }
    }

    try {
      const friendData = await getFriends();

      setFriends(friendData);
    } catch (error) {
      setFriends([]);

      showToast('친구 목록을 불러오지 못했습니다.');
    }

    if (!plannerId) {
      setCompanions([]);
      setLoading(false);
      return;
    }

    try {
      const memberData =
        await getPlannerMembers(plannerId);

      setCompanions(memberData);
    } catch (error) {
      setCompanions([]);

      showToast('플래너 멤버를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [plannerId, showToast]);

  useEffect(() => {
    if (!visible) {
      return;
    }

    // 모달을 열 때 두 입력창을 각각 초기화
    setInviteEmailInput('');
    setFriendSearchInput('');

    setHoveredFriendId(null);
    setToastMessage('');

    toastOpacity.setValue(0);

    void loadData();
  }, [visible, loadData, toastOpacity]);

  // =========================================================
  // Friend Filtering
  // =========================================================

  const availableFriends = useMemo(() => {
    return friends.filter((friend) => {
      const alreadyMember = companions.some(
        (member) =>
          member.email.toLowerCase() ===
          friend.email.toLowerCase(),
      );

      return !alreadyMember;
    });
  }, [friends, companions]);

  const filteredFriends = useMemo(() => {
    // 이메일 초대 입력값은 이 필터에 사용하지 않음
    const keyword = friendSearchInput
      .trim()
      .toLowerCase();

    if (!keyword) {
      return availableFriends;
    }

    return availableFriends.filter((friend) => {
      const nickname =
        friend.nickname?.toLowerCase() ?? '';

      const friendEmail =
        friend.email?.toLowerCase() ?? '';

      return (
        nickname.includes(keyword) ||
        friendEmail.includes(keyword)
      );
    });
  }, [availableFriends, friendSearchInput]);

  // =========================================================
  // Friend Invitation
  // =========================================================

  const handleInviteFriend = async (friend: Friend) => {
    if (!plannerId) {
      showToast('플래너 정보를 찾을 수 없습니다.');
      return;
    }

    try {
      setInvitingEmail(friend.email);

      await inviteFriendToPlanner(
        plannerId,
        friend.email,
      );

      showToast(
        `${friend.nickname}님에게 초대를 보냈습니다.`,
      );
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;

      if (
        message === '이미 초대 요청을 보낸 사용자입니다.'
      ) {
        showToast('이미 초대 요청을 보냈습니다.');
        return;
      }

      showToast(
        typeof message === 'string'
          ? message
          : '친구 초대 중 오류가 발생했습니다.',
      );
    } finally {
      setInvitingEmail(null);
    }
  };

  // =========================================================
  // Copy Invite Code
  // =========================================================

  const handleCopyInviteCode = async () => {
    if (!inviteCode) {
      showToast('복사할 초대 코드가 없습니다.');
      return;
    }

    try {
      await Clipboard.setStringAsync(inviteCode);

      showToast('초대 코드가 복사되었습니다.');
    } catch (error) {
      showToast('초대 코드를 복사하지 못했습니다.');
    }
  };

  // =========================================================
  // Email Invitation
  // =========================================================

  const handleEmailInvite = async () => {
    if (sendingEmailInvite) {
      return;
    }

    const recipient = inviteEmailInput
      .trim()
      .toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(recipient)) {
      showToast('올바른 이메일 주소를 입력해주세요.');
      return;
    }

    if (!plannerId) {
      showToast('플래너 정보를 찾을 수 없습니다.');
      return;
    }

    try {
      setSendingEmailInvite(true);

      await inviteEmailToPlanner(
        plannerId,
        recipient,
      );

      // 이메일 초대 입력창만 초기화
      setInviteEmailInput('');

      showToast('초대 메일을 발송했습니다.');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;

        let message = '이메일 초대에 실패했습니다.';

        if (
          responseData &&
          typeof responseData === 'object' &&
          typeof responseData.message === 'string'
        ) {
          message = responseData.message;
        } else if (
          typeof responseData === 'string' &&
          responseData.trim()
        ) {
          message = responseData;
        } else if (error.response?.status === 400) {
          message =
            '초대 요청이 거부되었습니다. 서버 로그를 확인해주세요.';
        } else if (error.response?.status === 403) {
          message =
            '이메일 초대 권한이 없습니다.';
        } else if (error.response?.status === 404) {
          message =
            '이메일 초대 API를 찾을 수 없습니다.';
        } else if (!error.response) {
          message =
            '서버에 연결할 수 없습니다.';
        }

        showToast(message);
      } else {
        showToast('이메일 초대 중 오류가 발생했습니다.');
      }
    } finally {
      setSendingEmailInvite(false);
    }
  };

  // =========================================================
  // Remove Planner Member
  // =========================================================

  const handleRemoveMember = async (
    member: PlannerMember,
  ) => {
    if (!plannerId) {
      showToast('플래너 정보를 찾을 수 없습니다.');
      return;
    }

    if (member.role === 'OWNER') {
      showToast('플래너 소유자는 삭제할 수 없습니다.');
      return;
    }

    try {
      setRemovingMemberId(member.memberId);

      await removePlannerMember(
        plannerId,
        member.memberId,
      );

      setCompanions((prev) =>
        prev.filter(
          (item) =>
            item.memberId !== member.memberId,
        ),
      );

      showToast(
        `${member.nickname}님을 플래너에서 제외했습니다.`,
      );
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;

      showToast(
        typeof message === 'string'
          ? message
          : '일행을 삭제하는 중 오류가 발생했습니다.',
      );
    } finally {
      setRemovingMemberId(null);
    }
  };

  // =========================================================
  // Profile Avatar
  // =========================================================

  const ProfileAvatar = ({
    image,
    nickname,
    size = 34,
  }: {
    image: string | null;
    nickname: string;
    size?: number;
  }) => {
    if (image) {
      return (
        <Image
          source={{ uri: image }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
          }}
        />
      );
    }

    return (
      <View
        className="items-center justify-center bg-[#E6EEF9]"
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
        }}
      >
        <Text className="text-[12px] font-bold text-[#6482AD]">
          {nickname?.charAt(0)?.toUpperCase() || '?'}
        </Text>
      </View>
    );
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
        className="flex-1 items-center justify-center px-5"
        style={{
          backgroundColor: 'rgba(28, 39, 56, 0.28)',
        }}
      >
        <Pressable
          className="absolute inset-0"
          onPress={onClose}
        />

        <View
          className="relative w-full max-w-[565px] max-h-[86%] overflow-hidden rounded-[16px] bg-white"
          style={{
            shadowColor: '#243750',
            shadowOffset: {
              width: 0,
              height: 10,
            },
            shadowOpacity: 0.18,
            shadowRadius: 24,
            elevation: 15,
          }}
        >
          {/* =====================================================
              Toast - 체크 표시 없음
          ===================================================== */}

          {toastMessage !== '' && (
            <View
              pointerEvents="none"
              className="absolute left-0 right-0 top-[78px] z-[100] items-center px-6"
            >
              <Animated.View
                className="max-w-full items-center justify-center rounded-xl border border-[#D8E5F5] bg-white px-5 py-3"
                style={{
                  opacity: toastOpacity,
                  transform: [
                    {
                      translateY: toastTranslateY,
                    },
                  ],
                  shadowColor: '#243750',
                  shadowOffset: {
                    width: 0,
                    height: 4,
                  },
                  shadowOpacity: 0.12,
                  shadowRadius: 10,
                  elevation: 20,
                }}
              >
                <Text className="font-pretendard-medium text-[13px] leading-[20px] text-[#294B77] text-center">
                  {toastMessage}
                </Text>
              </Animated.View>
            </View>
          )}

          {/* =====================================================
              Header
          ===================================================== */}

          <View className="h-[66px] flex-row items-center justify-between px-[30px]">
            <Text className="text-[20px] font-bold text-[#173C76]">
              + 일행 추가
            </Text>

            <Pressable
              className="h-8 w-8 items-center justify-center"
              onPress={onClose}
            >
              <Text className="text-[26px] font-light text-[#536985]">
                ×
              </Text>
            </Pressable>
          </View>

          <View className="mx-[30px] h-px bg-[#D5E0F0]" />

          <ScrollView
            style={{
              flexGrow: 0,
            }}
            contentContainerStyle={{
              paddingHorizontal: 30,
              paddingTop: 30,
              paddingBottom: 32,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* =====================================================
                Invite Code
            ===================================================== */}

            <View className="mb-7 rounded-[13px] border border-[#C7D7ED] bg-[#F7FAFE] px-4 py-4">
              <Text className="text-[15px] font-bold text-[#173C76]">
                초대 코드
              </Text>

              <Text className="mb-3 mt-1 text-[11px] text-[#7185A1]">
                일행에게 코드를 전달하면 같은 플래너에 참여할 수 있습니다.
              </Text>

              <View className="flex-row items-center gap-3">
                <View className="h-[48px] flex-1 items-center justify-center rounded-[9px] border border-[#D5E0F0] bg-white">
                  {codeLoading ? (
                    <ActivityIndicator
                      size="small"
                      color="#7EA4DF"
                    />
                  ) : (
                    <Text
                      selectable
                      className="text-[17px] font-bold tracking-[3px] text-[#173C76]"
                    >
                      {inviteCode || '코드 없음'}
                    </Text>
                  )}
                </View>

                <Pressable
                  disabled={!inviteCode || codeLoading}
                  onPress={handleCopyInviteCode}
                  className={`h-[48px] min-w-[76px] items-center justify-center rounded-[9px] px-3 ${
                    !inviteCode || codeLoading
                      ? 'bg-[#D1DBEA]'
                      : 'bg-[#AFC8EC]'
                  }`}
                >
                  <Text className="text-[13px] font-bold text-white">
                    복사
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* =====================================================
                Email Invitation
            ===================================================== */}

            <View className="flex-row items-center gap-3">
              <TextInput
                key="email-invitation-field"
                nativeID="email-invitation-field"
                value={inviteEmailInput}
                onChangeText={(value) => {
                  // 이메일 입력값만 변경
                  setInviteEmailInput(value);
                }}
                placeholder="이메일로 일행을 추가해 보세요"
                placeholderTextColor="#9AA8BC"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                textContentType="none"
                keyboardType="email-address"
                style={{
                  flex: 1,
                  height: 60,
                  paddingHorizontal: 16,
                  borderWidth: 1,
                  borderColor: '#8CB2F0',
                  borderRadius: 13,
                  color: '#253C5C',
                  fontSize: 13,
                }}
              />

              <Pressable
                className="h-[60px] w-[90px] items-center justify-center rounded-[13px] bg-[#AFC8EC]"
                onPress={() => {
                  void handleEmailInvite();
                }}
                disabled={sendingEmailInvite}
                style={{
                  opacity: sendingEmailInvite
                    ? 0.6
                    : 1,
                }}
              >
                <Text className="text-[16px] font-bold text-white">
                  {sendingEmailInvite
                    ? '발송 중'
                    : '추가'}
                </Text>
              </Pressable>
            </View>

            {/* =====================================================
                Friends
            ===================================================== */}

            <View className="mb-[14px] mt-[34px] flex-row items-center justify-between">
              <Text className="text-[16px] font-bold text-[#173C76]">
                친구
              </Text>

              <Text className="text-[11px] text-[#617899]">
                {availableFriends.length}명
              </Text>
            </View>

            {/* 친구 검색창: 이메일 입력창과 독립 */}

            <TextInput
              key="friend-search-field"
              nativeID="friend-search-field"
              value={friendSearchInput}
              onChangeText={(value) => {
                // 친구 검색 입력값만 변경
                setFriendSearchInput(value);
              }}
              placeholder="닉네임 또는 이메일로 친구 검색"
              placeholderTextColor="#9AA8BC"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              style={{
                height: 48,
                paddingHorizontal: 15,
                borderWidth: 1,
                borderColor: '#C7D7ED',
                borderRadius: 10,
                backgroundColor: '#FBFCFF',
                color: '#2A405F',
                fontSize: 11,
              }}
            />

            {loading ? (
              <View className="min-h-[90px] items-center justify-center">
                <ActivityIndicator
                  size="small"
                  color="#7EA4DF"
                />
              </View>
            ) : filteredFriends.length === 0 ? (
              <View className="min-h-[70px] items-center justify-center py-[14px]">
                <Text className="text-[10px] text-[#8A9AB0]">
                  초대할 수 있는 친구가 없습니다.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingTop: 16,
                  paddingBottom: 4,
                  gap: 10,
                }}
              >
                {filteredFriends.map((friend) => {
                  const isInviting =
                    invitingEmail === friend.email;

                  const isHovered =
                    hoveredFriendId === friend.friendId;

                  return (
                    <View
                      key={friend.friendId}
                      className="min-h-[92px] w-[155px] rounded-[9px] border border-[#C5D6EF] bg-white p-3"
                    >
                      <View className="flex-row items-center">
                        <ProfileAvatar
                          image={friend.profileImage}
                          nickname={friend.nickname}
                          size={34}
                        />

                        <View className="ml-2 min-w-0 flex-1">
                          <Text
                            className="text-[10px] font-bold text-[#233D62]"
                            numberOfLines={1}
                          >
                            {friend.nickname}
                          </Text>

                          <Text
                            className="mt-[3px] text-[7px] text-[#8A9AB0]"
                            numberOfLines={1}
                          >
                            {friend.email}
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        disabled={invitingEmail !== null}
                        onHoverIn={() => {
                          setHoveredFriendId(
                            friend.friendId,
                          );
                        }}
                        onHoverOut={() => {
                          setHoveredFriendId(null);
                        }}
                        className={`ml-[42px] mt-[6px] h-5 min-w-[40px] self-start items-center justify-center rounded-[3px] border px-[10px] ${
                          isHovered
                            ? 'border-[#9FB8DF] bg-[#9FB8DF]'
                            : 'border-[#B5C9EA] bg-white'
                        } ${
                          invitingEmail !== null
                            ? 'opacity-50'
                            : ''
                        }`}
                        style={({ pressed }) =>
                          pressed
                            ? {
                                backgroundColor:
                                  '#8DAAD5',
                                borderColor:
                                  '#8DAAD5',
                                transform: [
                                  {
                                    scale: 0.98,
                                  },
                                ],
                              }
                            : undefined
                        }
                        onPress={() => {
                          void handleInviteFriend(friend);
                        }}
                      >
                        {isInviting ? (
                          <ActivityIndicator
                            size="small"
                            color={
                              isHovered
                                ? '#FFFFFF'
                                : '#7EA4DF'
                            }
                          />
                        ) : (
                          <Text
                            className={`text-[8px] font-semibold ${
                              isHovered
                                ? 'text-white'
                                : 'text-[#7B96C0]'
                            }`}
                          >
                            초대
                          </Text>
                        )}
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>
            )}

            {/* =====================================================
                Planner Members
            ===================================================== */}

            <View className="mb-[14px] mt-8 flex-row items-center justify-between">
              <Text className="text-[16px] font-bold text-[#173C76]">
                플래너 멤버
              </Text>

              <Text className="text-[11px] text-[#617899]">
                {companions.length}명
              </Text>
            </View>

            <View className="gap-2">
              {companions.length === 0 ? (
                <View className="min-h-[70px] items-center justify-center py-[14px]">
                  <Text className="text-[10px] text-[#8A9AB0]">
                    현재 플래너 멤버가 없습니다.
                  </Text>
                </View>
              ) : (
                companions.map((member) => {
                  const isRemoving =
                    removingMemberId ===
                    member.memberId;

                  return (
                    <View
                      key={member.memberId}
                      className="min-h-[66px] flex-row items-center rounded-[9px] border border-[#C5D6EF] bg-white px-[14px] py-[10px]"
                    >
                      <ProfileAvatar
                        image={member.profileImage}
                        nickname={member.nickname}
                        size={34}
                      />

                      <View className="ml-[10px] min-w-0 flex-1">
                        <Text
                          className="text-[11px] font-bold text-[#233D62]"
                          numberOfLines={1}
                        >
                          {member.nickname}
                        </Text>

                        <Text
                          className="mt-[3px] text-[8px] text-[#8A9AB0]"
                          numberOfLines={1}
                        >
                          {member.email}
                        </Text>
                      </View>

                      {member.role === 'OWNER' ? (
                        <View className="w-[42px] items-center justify-center gap-px">
                          <Text className="text-[18px] leading-[20px] text-[#163B78]">
                            ♛
                          </Text>

                          <Text className="text-[8px] text-[#637696]">
                            소유자
                          </Text>
                        </View>
                      ) : (
                        <Pressable
                          disabled={
                            removingMemberId !== null
                          }
                          className={`h-6 min-w-[44px] items-center justify-center rounded-[5px] border border-[#C5D6EF] bg-white px-[9px] ${
                            removingMemberId !== null
                              ? 'opacity-50'
                              : ''
                          }`}
                          onPress={() => {
                            void handleRemoveMember(
                              member,
                            );
                          }}
                        >
                          {isRemoving ? (
                            <ActivityIndicator
                              size="small"
                              color="#7B96C0"
                            />
                          ) : (
                            <Text className="text-[8px] font-semibold text-[#7187A7]">
                              삭제
                            </Text>
                          )}
                        </Pressable>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
