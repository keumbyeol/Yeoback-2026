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
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  Friend,
  getFriends,
} from '@/api/friends';

import {
  getPlannerMembers,
  inviteFriendToPlanner,
  PlannerMember,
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

  const [email, setEmail] =
    useState('');

  const [searchText, setSearchText] =
    useState('');

  const [friends, setFriends] =
    useState<Friend[]>([]);

  const [companions, setCompanions] =
    useState<PlannerMember[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [invitingEmail, setInvitingEmail] =
    useState<string | null>(null);

  const [removingMemberId, setRemovingMemberId] =
    useState<number | null>(null);

  const [
    hoveredFriendId,
    setHoveredFriendId,
  ] = useState<number | null>(null);


  // ---------------------------------------------------------------------------
  // Toast
  // ---------------------------------------------------------------------------

  const [toastMessage, setToastMessage] =
    useState('');

  const toastOpacity =
    useRef(
      new Animated.Value(0),
    ).current;

  const toastTranslateY =
    useRef(
      new Animated.Value(-8),
    ).current;

  const toastTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );


  const showToast =
    useCallback(
      (message: string) => {

        if (toastTimerRef.current) {
          clearTimeout(
            toastTimerRef.current,
          );
        }

        setToastMessage(message);

        toastOpacity.setValue(0);
        toastTranslateY.setValue(-8);


        Animated.parallel([
          Animated.timing(
            toastOpacity,
            {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            },
          ),

          Animated.timing(
            toastTranslateY,
            {
              toValue: 0,
              duration: 180,
              useNativeDriver: true,
            },
          ),
        ]).start();


        toastTimerRef.current =
          setTimeout(
            () => {

              Animated.parallel([
                Animated.timing(
                  toastOpacity,
                  {
                    toValue: 0,
                    duration: 180,
                    useNativeDriver: true,
                  },
                ),

                Animated.timing(
                  toastTranslateY,
                  {
                    toValue: -5,
                    duration: 180,
                    useNativeDriver: true,
                  },
                ),
              ]).start(
                () => {
                  setToastMessage('');
                },
              );

            },
            2500,
          );
      },
      [
        toastOpacity,
        toastTranslateY,
      ],
    );


  useEffect(() => {

    return () => {

      if (toastTimerRef.current) {
        clearTimeout(
          toastTimerRef.current,
        );
      }

    };

  }, []);


  // ---------------------------------------------------------------------------
  // 친구 + 플래너 멤버 조회
  // ---------------------------------------------------------------------------

  const loadData =
    useCallback(
      async () => {

        setLoading(true);


        // 친구 목록
        try {

          const friendData =
            await getFriends();

          setFriends(
            friendData,
          );

        } catch (error) {

          console.error(
            '친구 목록 조회 실패:',
            error,
          );

          setFriends([]);

          showToast(
            '친구 목록을 불러오지 못했습니다.',
          );
        }


        // plannerId가 없는 경우
        if (!plannerId) {

          setCompanions([]);
          setLoading(false);

          return;
        }


        // 플래너 멤버
        try {

          const memberData =
            await getPlannerMembers(
              plannerId,
            );

          setCompanions(
            memberData,
          );

        } catch (error) {

          console.error(
            '플래너 멤버 조회 실패:',
            error,
          );

          setCompanions([]);

          showToast(
            '플래너 멤버를 불러오지 못했습니다.',
          );

        } finally {

          setLoading(false);

        }

      },
      [
        plannerId,
        showToast,
      ],
    );


  // ---------------------------------------------------------------------------
  // 모달 열릴 때 초기화
  // ---------------------------------------------------------------------------

  useEffect(() => {

    if (!visible) {
      return;
    }


    setSearchText('');
    setEmail('');

    setHoveredFriendId(
      null,
    );

    setToastMessage('');

    toastOpacity.setValue(0);

    loadData();

  }, [
    visible,
    loadData,
    toastOpacity,
  ]);


  // ---------------------------------------------------------------------------
  // 이미 플래너 멤버인 친구 제외
  // ---------------------------------------------------------------------------

  const availableFriends =
    useMemo(
      () => {

        return friends.filter(
          friend => {

            const alreadyMember =
              companions.some(
                member =>
                  member.email
                    .toLowerCase() ===
                  friend.email
                    .toLowerCase(),
              );

            return !alreadyMember;
          },
        );

      },
      [
        friends,
        companions,
      ],
    );


  // ---------------------------------------------------------------------------
  // 친구 검색
  // ---------------------------------------------------------------------------

  const filteredFriends =
    useMemo(
      () => {

        const keyword =
          searchText
            .trim()
            .toLowerCase();


        if (!keyword) {
          return availableFriends;
        }


        return availableFriends.filter(
          friend => {

            const nickname =
              friend.nickname
                ?.toLowerCase() ?? '';

            const emailValue =
              friend.email
                ?.toLowerCase() ?? '';


            return (
              nickname.includes(
                keyword,
              ) ||
              emailValue.includes(
                keyword,
              )
            );
          },
        );

      },
      [
        availableFriends,
        searchText,
      ],
    );


  // ---------------------------------------------------------------------------
  // 친구 플래너 초대
  // ---------------------------------------------------------------------------

  const handleInviteFriend =
    async (
      friend: Friend,
    ) => {

      if (!plannerId) {

        showToast(
          '플래너 정보를 찾을 수 없습니다.',
        );

        return;
      }


      try {

        setInvitingEmail(
          friend.email,
        );


        await inviteFriendToPlanner(
          plannerId,
          friend.email,
        );


        showToast(
          `${friend.nickname}님에게 초대를 보냈습니다.`,
        );

      } catch (error: any) {

        console.error(
          '플래너 친구 초대 실패:',
          error,
        );


        const message =
          error?.response
            ?.data
            ?.message;


        // 이미 PENDING 초대가 존재하는 경우
        if (
          message ===
          '이미 초대 요청을 보낸 사용자입니다.'
        ) {

          showToast(
            '이미 초대 요청을 보냈습니다.',
          );

          return;
        }


        // 백엔드에서 내려온 다른 오류 메시지
        if (message) {

          showToast(
            message,
          );

          return;
        }


        // 서버 응답 자체가 없는 경우
        showToast(
          '친구 초대 중 오류가 발생했습니다.',
        );

      } finally {

        setInvitingEmail(
          null,
        );

      }
    };


  // ---------------------------------------------------------------------------
  // 이메일 초대
  //
  // 현재 UI만 존재
  // EMAIL 초대 백엔드는 아직 연결하지 않음
  // ---------------------------------------------------------------------------

  const handleEmailInvite =
    () => {

      // 아직 기능 연결하지 않음

    };


  // ---------------------------------------------------------------------------
  // 플래너 멤버 삭제
  // ---------------------------------------------------------------------------

  const handleRemoveMember =
    async (
      member: PlannerMember,
    ) => {

      if (!plannerId) {

        showToast(
          '플래너 정보를 찾을 수 없습니다.',
        );

        return;
      }


      if (
        member.role === 'OWNER'
      ) {

        showToast(
          '플래너 소유자는 삭제할 수 없습니다.',
        );

        return;
      }


      try {

        setRemovingMemberId(
          member.memberId,
        );


        await removePlannerMember(
          plannerId,
          member.memberId,
        );


        setCompanions(
          prev =>
            prev.filter(
              item =>
                item.memberId !==
                member.memberId,
            ),
        );


        showToast(
          `${member.nickname}님을 플래너에서 제외했습니다.`,
        );

      } catch (error: any) {

        console.error(
          '플래너 멤버 삭제 실패:',
          error,
        );


        const message =
          error?.response
            ?.data
            ?.message;


        showToast(
          message ??
          '일행을 삭제하는 중 오류가 발생했습니다.',
        );

      } finally {

        setRemovingMemberId(
          null,
        );

      }
    };


  // ---------------------------------------------------------------------------
  // 프로필 이미지
  // ---------------------------------------------------------------------------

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
          source={{
            uri: image,
          }}
          style={{
            width: size,
            height: size,
            borderRadius:
              size / 2,
          }}
        />
      );
    }


    return (
      <View
        style={[
          styles.avatarFallback,
          {
            width: size,
            height: size,
            borderRadius:
              size / 2,
          },
        ]}
      >
        <Text
          style={
            styles.avatarFallbackText
          }
        >
          {nickname
            ?.charAt(0)
            ?.toUpperCase() ||
            '?'}
        </Text>
      </View>
    );
  };


  // ---------------------------------------------------------------------------
  // 화면
  // ---------------------------------------------------------------------------

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={
        onClose
      }
    >

      <View
        style={
          styles.overlay
        }
      >

        <Pressable
          style={
            StyleSheet.absoluteFill
          }
          onPress={
            onClose
          }
        />


        <View
          style={
            styles.modal
          }
        >

          {/* --------------------------------------------------------------- */}
          {/* Toast */}
          {/* --------------------------------------------------------------- */}

          {toastMessage !== '' && (

            <Animated.View
              pointerEvents="none"
              style={[
                styles.toast,
                {
                  opacity:
                    toastOpacity,

                  transform: [
                    {
                      translateY:
                        toastTranslateY,
                    },
                  ],
                },
              ]}
            >

              <View
                style={
                  styles.toastCheck
                }
              >
                <Text
                  style={
                    styles.toastCheckText
                  }
                >
                  ✓
                </Text>
              </View>


              <Text
                style={
                  styles.toastText
                }
                numberOfLines={2}
              >
                {toastMessage}
              </Text>

            </Animated.View>

          )}


          {/* --------------------------------------------------------------- */}
          {/* Header */}
          {/* --------------------------------------------------------------- */}

          <View
            style={
              styles.header
            }
          >

            <Text
              style={
                styles.title
              }
            >
              + 일행 추가
            </Text>


            <Pressable
              style={
                styles.closeButton
              }
              onPress={
                onClose
              }
            >
              <Text
                style={
                  styles.closeText
                }
              >
                ×
              </Text>
            </Pressable>

          </View>


          <View
            style={
              styles.divider
            }
          />


          {/* --------------------------------------------------------------- */}
          {/* Content */}
          {/* --------------------------------------------------------------- */}

          <ScrollView
            style={
              styles.scroll
            }
            contentContainerStyle={
              styles.scrollContent
            }
            showsVerticalScrollIndicator={
              false
            }
          >

            {/* 이메일 초대 */}

            <View
              style={
                styles.emailRow
              }
            >

              <TextInput
                value={
                  email
                }
                onChangeText={
                  setEmail
                }
                placeholder="이메일로 일행을 추가해 보세요"
                placeholderTextColor="#9AA8BC"
                style={
                  styles.emailInput
                }
                autoCapitalize="none"
              />


              <Pressable
                style={
                  styles.emailAddButton
                }
                onPress={
                  handleEmailInvite
                }
              >
                <Text
                  style={
                    styles.emailAddButtonText
                  }
                >
                  추가
                </Text>
              </Pressable>

            </View>


            {/* ------------------------------------------------------------- */}
            {/* 친구 */}
            {/* ------------------------------------------------------------- */}

            <View
              style={
                styles.sectionHeader
              }
            >

              <Text
                style={
                  styles.sectionTitle
                }
              >
                친구
              </Text>


              <Text
                style={
                  styles.sectionCount
                }
              >
                {availableFriends.length}명
              </Text>

            </View>


            <TextInput
              value={
                searchText
              }
              onChangeText={
                setSearchText
              }
              placeholder="닉네임 또는 이메일로 친구 검색"
              placeholderTextColor="#9AA8BC"
              style={
                styles.searchInput
              }
              autoCapitalize="none"
            />


            {loading ? (

              <View
                style={
                  styles.loadingBox
                }
              >
                <ActivityIndicator
                  size="small"
                  color="#7EA4DF"
                />
              </View>

            ) : filteredFriends.length === 0 ? (

              <View
                style={
                  styles.emptyBox
                }
              >
                <Text
                  style={
                    styles.emptyText
                  }
                >
                  초대할 수 있는 친구가 없습니다.
                </Text>
              </View>

            ) : (

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={
                  false
                }
                contentContainerStyle={
                  styles.friendList
                }
              >

                {filteredFriends.map(
                  friend => {

                    const isInviting =
                      invitingEmail ===
                      friend.email;

                    const isHovered =
                      hoveredFriendId ===
                      friend.friendId;


                    return (
                      <View
                        key={
                          friend.friendId
                        }
                        style={
                          styles.friendCard
                        }
                      >

                        <View
                          style={
                            styles.friendInfoRow
                          }
                        >

                          <ProfileAvatar
                            image={
                              friend.profileImage
                            }
                            nickname={
                              friend.nickname
                            }
                            size={34}
                          />


                          <View
                            style={
                              styles.friendTextArea
                            }
                          >

                            <Text
                              style={
                                styles.friendName
                              }
                              numberOfLines={1}
                            >
                              {friend.nickname}
                            </Text>


                            <Text
                              style={
                                styles.friendEmail
                              }
                              numberOfLines={1}
                            >
                              {friend.email}
                            </Text>

                          </View>

                        </View>


                        <Pressable
                          disabled={
                            invitingEmail !==
                            null
                          }
                          onHoverIn={() =>
                            setHoveredFriendId(
                              friend.friendId,
                            )
                          }
                          onHoverOut={() =>
                            setHoveredFriendId(
                              null,
                            )
                          }
                          style={({
                            pressed,
                          }) => [
                            styles.inviteButton,

                            isHovered &&
                              styles.inviteButtonHover,

                            pressed &&
                              styles.inviteButtonPressed,

                            invitingEmail !==
                              null &&
                              styles.disabledInviteButton,
                          ]}
                          onPress={() =>
                            handleInviteFriend(
                              friend,
                            )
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
                              style={[
                                styles.inviteButtonText,

                                isHovered &&
                                  styles.inviteButtonTextHover,
                              ]}
                            >
                              초대
                            </Text>

                          )}

                        </Pressable>

                      </View>
                    );
                  },
                )}

              </ScrollView>

            )}


            {/* ------------------------------------------------------------- */}
            {/* 현재 플래너 멤버 */}
            {/* ------------------------------------------------------------- */}

            <View
              style={[
                styles.sectionHeader,
                styles.memberSectionHeader,
              ]}
            >

              <Text
                style={
                  styles.sectionTitle
                }
              >
                플래너 멤버
              </Text>


              <Text
                style={
                  styles.sectionCount
                }
              >
                {companions.length}명
              </Text>

            </View>


            <View
              style={
                styles.memberList
              }
            >

              {companions.length === 0 ? (

                <View
                  style={
                    styles.emptyBox
                  }
                >
                  <Text
                    style={
                      styles.emptyText
                    }
                  >
                    현재 플래너 멤버가 없습니다.
                  </Text>
                </View>

              ) : (

                companions.map(
                  member => {

                    const isRemoving =
                      removingMemberId ===
                      member.memberId;


                    return (
                      <View
                        key={
                          member.memberId
                        }
                        style={
                          styles.memberRow
                        }
                      >

                        <ProfileAvatar
                          image={
                            member.profileImage
                          }
                          nickname={
                            member.nickname
                          }
                          size={34}
                        />


                        <View
                          style={
                            styles.memberInfo
                          }
                        >

                          <Text
                            style={
                              styles.memberName
                            }
                            numberOfLines={1}
                          >
                            {member.nickname}
                          </Text>


                          <Text
                            style={
                              styles.memberEmail
                            }
                            numberOfLines={1}
                          >
                            {member.email}
                          </Text>

                        </View>


                        {member.role ===
                        'OWNER' ? (

                          <View
                            style={
                              styles.ownerArea
                            }
                          >

                            <Text
                              style={
                                styles.crown
                              }
                            >
                              ♛
                            </Text>


                            <Text
                              style={
                                styles.ownerText
                              }
                            >
                              소유자
                            </Text>

                          </View>

                        ) : (

                          <Pressable
                            disabled={
                              removingMemberId !==
                              null
                            }
                            style={[
                              styles.removeButton,

                              removingMemberId !==
                                null &&
                                styles.disabledRemoveButton,
                            ]}
                            onPress={() =>
                              handleRemoveMember(
                                member,
                              )
                            }
                          >

                            {isRemoving ? (

                              <ActivityIndicator
                                size="small"
                                color="#7B96C0"
                              />

                            ) : (

                              <Text
                                style={
                                  styles.removeButtonText
                                }
                              >
                                삭제
                              </Text>

                            )}

                          </Pressable>

                        )}

                      </View>
                    );
                  },
                )

              )}

            </View>

          </ScrollView>

        </View>

      </View>

    </Modal>
  );
}


const styles =
  StyleSheet.create({

    overlay: {
      flex: 1,
      backgroundColor:
        'rgba(28, 39, 56, 0.28)',
      justifyContent:
        'center',
      alignItems:
        'center',
      paddingHorizontal: 20,
    },


    modal: {
      width: '100%',
      maxWidth: 565,
      maxHeight: '86%',
      backgroundColor:
        '#FFFFFF',
      borderRadius: 16,
      overflow: 'hidden',

      position: 'relative',

      shadowColor:
        '#243750',

      shadowOffset: {
        width: 0,
        height: 10,
      },

      shadowOpacity: 0.18,
      shadowRadius: 24,

      elevation: 15,
    },


    // -----------------------------------------------------------------------
    // Toast
    // -----------------------------------------------------------------------

    toast: {
      position: 'absolute',

      top: 18,
      left: 90,
      right: 90,

      minHeight: 42,

      zIndex: 100,
      elevation: 20,

      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',

      paddingHorizontal: 14,
      paddingVertical: 9,

      backgroundColor:
        '#F5F8FE',

      borderWidth: 1,
      borderColor:
        '#B5C9EA',

      borderRadius: 10,

      shadowColor:
        '#6E8FBD',

      shadowOffset: {
        width: 0,
        height: 3,
      },

      shadowOpacity: 0.13,
      shadowRadius: 7,
    },


    toastCheck: {
      width: 20,
      height: 20,

      borderRadius: 10,

      backgroundColor:
        '#B5C9EA',

      alignItems:
        'center',

      justifyContent:
        'center',

      marginRight: 8,
    },


    toastCheckText: {
      color:
        '#FFFFFF',

      fontSize: 11,
      fontWeight:
        '700',
    },


    toastText: {
      flexShrink: 1,

      fontSize: 11,

      fontWeight:
        '600',

      color:
        '#45648F',

      textAlign:
        'center',
    },


    // -----------------------------------------------------------------------
    // Header
    // -----------------------------------------------------------------------

    header: {
      height: 66,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',

      paddingHorizontal: 30,
    },


    title: {
      fontSize: 20,

      fontWeight:
        '700',

      color:
        '#173C76',
    },


    closeButton: {
      width: 32,
      height: 32,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    closeText: {
      fontSize: 26,

      fontWeight:
        '300',

      color:
        '#536985',
    },


    divider: {
      height: 1,

      backgroundColor:
        '#D5E0F0',

      marginHorizontal: 30,
    },


    scroll: {
      flexGrow: 0,
    },


    scrollContent: {
      paddingHorizontal: 30,
      paddingTop: 30,
      paddingBottom: 32,
    },


    // -----------------------------------------------------------------------
    // Email
    // -----------------------------------------------------------------------

    emailRow: {
      flexDirection:
        'row',

      alignItems:
        'center',

      gap: 12,
    },


    emailInput: {
      flex: 1,

      height: 60,

      paddingHorizontal: 16,

      borderWidth: 1,

      borderColor:
        '#8CB2F0',

      borderRadius: 13,

      color:
        '#253C5C',

      fontSize: 13,

      outlineStyle: 'none',
    } as any,


    emailAddButton: {
      width: 90,
      height: 60,

      borderRadius: 13,

      backgroundColor:
        '#AFC8EC',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    emailAddButtonText: {
      color:
        '#FFFFFF',

      fontSize: 16,

      fontWeight:
        '700',
    },


    // -----------------------------------------------------------------------
    // Section
    // -----------------------------------------------------------------------

    sectionHeader: {
      marginTop: 34,
      marginBottom: 14,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',
    },


    sectionTitle: {
      fontSize: 16,

      fontWeight:
        '700',

      color:
        '#173C76',
    },


    sectionCount: {
      fontSize: 11,

      color:
        '#617899',
    },


    searchInput: {
      height: 48,

      paddingHorizontal: 15,

      borderWidth: 1,

      borderColor:
        '#C7D7ED',

      borderRadius: 10,

      backgroundColor:
        '#FBFCFF',

      color:
        '#2A405F',

      fontSize: 11,

      outlineStyle: 'none',
    } as any,


    // -----------------------------------------------------------------------
    // Friends
    // -----------------------------------------------------------------------

    friendList: {
      paddingTop: 16,
      paddingBottom: 4,

      gap: 10,
    },


    friendCard: {
      width: 155,

      minHeight: 92,

      padding: 12,

      borderWidth: 1,

      borderColor:
        '#C5D6EF',

      borderRadius: 9,

      backgroundColor:
        '#FFFFFF',
    },


    friendInfoRow: {
      flexDirection:
        'row',

      alignItems:
        'center',
    },


    friendTextArea: {
      flex: 1,

      marginLeft: 8,

      minWidth: 0,
    },


    friendName: {
      fontSize: 10,

      fontWeight:
        '700',

      color:
        '#233D62',
    },


    friendEmail: {
      marginTop: 3,

      fontSize: 7,

      color:
        '#8A9AB0',
    },


    inviteButton: {
      alignSelf:
        'flex-start',

      marginLeft: 42,
      marginTop: 6,

      paddingHorizontal: 10,

      minWidth: 40,
      height: 20,

      borderWidth: 1,

      borderColor:
        '#B5C9EA',

      backgroundColor:
        '#FFFFFF',

      borderRadius: 3,

      justifyContent:
        'center',

      alignItems:
        'center',
    },


    inviteButtonText: {
      fontSize: 8,

      color:
        '#7B96C0',

      fontWeight:
        '600',
    },


    inviteButtonHover: {
      backgroundColor:
        '#9FB8DF',

      borderColor:
        '#9FB8DF',
    },


    inviteButtonTextHover: {
      color:
        '#FFFFFF',
    },


    inviteButtonPressed: {
      backgroundColor:
        '#8DAAD5',

      borderColor:
        '#8DAAD5',

      transform: [
        {
          scale: 0.98,
        },
      ],
    },


    disabledInviteButton: {
      opacity: 0.5,
    },


    // -----------------------------------------------------------------------
    // Members
    // -----------------------------------------------------------------------

    memberSectionHeader: {
      marginTop: 32,
    },


    memberList: {
      gap: 8,
    },


    memberRow: {
      minHeight: 66,

      flexDirection:
        'row',

      alignItems:
        'center',

      paddingHorizontal: 14,
      paddingVertical: 10,

      borderWidth: 1,

      borderColor:
        '#C5D6EF',

      borderRadius: 9,

      backgroundColor:
        '#FFFFFF',
    },


    memberInfo: {
      flex: 1,

      marginLeft: 10,

      minWidth: 0,
    },


    memberName: {
      fontSize: 11,

      fontWeight:
        '700',

      color:
        '#233D62',
    },


    memberEmail: {
      marginTop: 3,

      fontSize: 8,

      color:
        '#8A9AB0',
    },


    ownerArea: {
      width: 42,

      alignItems:
        'center',

      justifyContent:
        'center',

      gap: 1,
    },


    crown: {
      fontSize: 18,

      color:
        '#163B78',

      lineHeight: 20,
    },


    ownerText: {
      fontSize: 8,

      color:
        '#637696',
    },


    removeButton: {
      minWidth: 44,
      height: 24,

      paddingHorizontal: 9,

      borderWidth: 1,

      borderColor:
        '#C5D6EF',

      borderRadius: 5,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#FFFFFF',
    },


    removeButtonText: {
      fontSize: 8,

      color:
        '#7187A7',

      fontWeight:
        '600',
    },


    disabledRemoveButton: {
      opacity: 0.5,
    },


    // -----------------------------------------------------------------------
    // Avatar
    // -----------------------------------------------------------------------

    avatarFallback: {
      backgroundColor:
        '#E6EEF9',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    avatarFallbackText: {
      color:
        '#6482AD',

      fontSize: 12,

      fontWeight:
        '700',
    },


    // -----------------------------------------------------------------------
    // Empty / Loading
    // -----------------------------------------------------------------------

    loadingBox: {
      minHeight: 90,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    emptyBox: {
      minHeight: 70,

      alignItems:
        'center',

      justifyContent:
        'center',

      paddingVertical: 14,
    },


    emptyText: {
      fontSize: 10,

      color:
        '#8A9AB0',
    },

  });