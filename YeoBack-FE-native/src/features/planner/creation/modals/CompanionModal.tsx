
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

import {
  type Friend,
  getFriends,
} from '@/api/friends';

import {
  getPlannerMembers,
  inviteFriendToPlanner,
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
  const [email, setEmail] = useState('');
  const [searchText, setSearchText] = useState('');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [companions, setCompanions] = useState<PlannerMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [invitingEmail, setInvitingEmail] = useState<string | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<number | null>(null);
  const [hoveredFriendId, setHoveredFriendId] = useState<number | null>(null);

  const [toastMessage, setToastMessage] = useState('');

  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTranslateY = useRef(new Animated.Value(-8)).current;

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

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
      }, 2500);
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

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const friendData = await getFriends();
      setFriends(friendData);
    } catch (error) {
      console.error('친구 목록 조회 실패:', error);
      setFriends([]);
      showToast('친구 목록을 불러오지 못했습니다.');
    }

    if (!plannerId) {
      setCompanions([]);
      setLoading(false);
      return;
    }

    try {
      const memberData = await getPlannerMembers(plannerId);
      setCompanions(memberData);
    } catch (error) {
      console.error('플래너 멤버 조회 실패:', error);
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

    setSearchText('');
    setEmail('');
    setHoveredFriendId(null);
    setToastMessage('');
    toastOpacity.setValue(0);

    loadData();
  }, [visible, loadData, toastOpacity]);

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
    const keyword = searchText.trim().toLowerCase();

    if (!keyword) {
      return availableFriends;
    }

    return availableFriends.filter((friend) => {
      const nickname = friend.nickname?.toLowerCase() ?? '';
      const emailValue = friend.email?.toLowerCase() ?? '';

      return (
        nickname.includes(keyword) ||
        emailValue.includes(keyword)
      );
    });
  }, [availableFriends, searchText]);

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

      showToast(`${friend.nickname}님에게 초대를 보냈습니다.`);
    } catch (error: any) {
      console.error('플래너 친구 초대 실패:', error);

      const message = error?.response?.data?.message;

      if (
        message === '이미 초대 요청을 보낸 사용자입니다.'
      ) {
        showToast('이미 초대 요청을 보냈습니다.');
        return;
      }

      if (message) {
        showToast(message);
        return;
      }

      showToast('친구 초대 중 오류가 발생했습니다.');
    } finally {
      setInvitingEmail(null);
    }
  };

  const handleEmailInvite = () => {
    // 이메일 초대 백엔드 미연결: 기존 동작 유지
  };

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
          (item) => item.memberId !== member.memberId,
        ),
      );

      showToast(
        `${member.nickname}님을 플래너에서 제외했습니다.`,
      );
    } catch (error: any) {
      console.error('플래너 멤버 삭제 실패:', error);

      const message = error?.response?.data?.message;

      showToast(
        message ??
          '일행을 삭제하는 중 오류가 발생했습니다.',
      );
    } finally {
      setRemovingMemberId(null);
    }
  };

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
          {toastMessage !== '' && (
            <Animated.View
              pointerEvents="none"
              className="absolute left-[90px] right-[90px] top-[18px] z-[100] min-h-[42px] flex-row items-center justify-center rounded-[10px] border border-[#B5C9EA] bg-[#F5F8FE] px-[14px] py-[9px]"
              style={{
                opacity: toastOpacity,
                transform: [
                  { translateY: toastTranslateY },
                ],
                shadowColor: '#6E8FBD',
                shadowOffset: {
                  width: 0,
                  height: 3,
                },
                shadowOpacity: 0.13,
                shadowRadius: 7,
                elevation: 20,
              }}
            >
              <View className="mr-2 h-5 w-5 items-center justify-center rounded-full bg-[#B5C9EA]">
                <Text className="text-[11px] font-bold text-white">
                  ✓
                </Text>
              </View>

              <Text
                numberOfLines={2}
                className="shrink text-center text-[11px] font-semibold text-[#45648F]"
              >
                {toastMessage}
              </Text>
            </Animated.View>
          )}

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
            style={{ flexGrow: 0 }}
            contentContainerStyle={{
              paddingHorizontal: 30,
              paddingTop: 30,
              paddingBottom: 32,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-row items-center gap-3">
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="이메일로 일행을 추가해 보세요"
                placeholderTextColor="#9AA8BC"
                autoCapitalize="none"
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
                onPress={handleEmailInvite}
              >
                <Text className="text-[16px] font-bold text-white">
                  추가
                </Text>
              </Pressable>
            </View>

            <View className="mb-[14px] mt-[34px] flex-row items-center justify-between">
              <Text className="text-[16px] font-bold text-[#173C76]">
                친구
              </Text>

              <Text className="text-[11px] text-[#617899]">
                {availableFriends.length}명
              </Text>
            </View>

            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="닉네임 또는 이메일로 친구 검색"
              placeholderTextColor="#9AA8BC"
              autoCapitalize="none"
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
                        onHoverIn={() =>
                          setHoveredFriendId(friend.friendId)
                        }
                        onHoverOut={() =>
                          setHoveredFriendId(null)
                        }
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
                                backgroundColor: '#8DAAD5',
                                borderColor: '#8DAAD5',
                                transform: [{ scale: 0.98 }],
                              }
                            : undefined
                        }
                        onPress={() =>
                          handleInviteFriend(friend)
                        }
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
                    removingMemberId === member.memberId;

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
                          disabled={removingMemberId !== null}
                          className={`h-6 min-w-[44px] items-center justify-center rounded-[5px] border border-[#C5D6EF] bg-white px-[9px] ${
                            removingMemberId !== null
                              ? 'opacity-50'
                              : ''
                          }`}
                          onPress={() =>
                            handleRemoveMember(member)
                          }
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
