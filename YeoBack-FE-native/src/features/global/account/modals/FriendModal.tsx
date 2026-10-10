import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import type {
  Friend,
} from '@/api/friends';


type FriendModalProps = {
  visible: boolean;

  focusInput?: boolean;

  friends: Friend[];

  loading: boolean;

  actionLoading: boolean;

  error: string | null;

  onClose: () => void;

  onSendRequest: (
    email: string,
  ) => Promise<void>;

  onRemoveFriend: (
    friendId: number,
  ) => Promise<void>;

  onRefresh: () => Promise<void>;
};


const MUTED_GRAY =
  '#999999';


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

  const [
    email,
    setEmail,
  ] =
    useState(
      '',
    );

  const [
    message,
    setMessage,
  ] =
    useState<string | null>(
      null,
    );

  const inputRef =
    useRef<TextInput>(
      null,
    );


  /* =========================================================
   * 모달 열릴 때 친구 목록 새로고침
   * ======================================================= */

  useEffect(
    () => {

      if (
        !visible
      ) {
        return;
      }

      void onRefresh();

    },
    [
      visible,
      onRefresh,
    ],
  );


  /* =========================================================
   * + 버튼으로 열었으면 이메일 입력칸 포커스
   * ======================================================= */

  useEffect(
    () => {

      if (
        !visible ||
        !focusInput
      ) {
        return;
      }

      const timer =
        setTimeout(
          () => {

            inputRef.current?.focus();

          },
          200,
        );

      return () =>
        clearTimeout(
          timer,
        );

    },
    [
      visible,
      focusInput,
    ],
  );


  /* =========================================================
   * 모달이 닫힐 때 입력 상태 초기화
   * ======================================================= */

  useEffect(
    () => {

      if (
        visible
      ) {
        return;
      }

      setEmail(
        '',
      );

      setMessage(
        null,
      );

    },
    [
      visible,
    ],
  );


  /* =========================================================
   * 친구 요청
   * ======================================================= */

  const handleSend =
    async () => {

      const trimmedEmail =
        email.trim();

      if (
        !trimmedEmail
      ) {

        setMessage(
          '친구의 이메일을 입력해 주세요.',
        );

        return;
      }

      try {

        setMessage(
          null,
        );

        await onSendRequest(
          trimmedEmail,
        );

        setEmail(
          '',
        );

        setMessage(
          '친구 요청을 보냈습니다.',
        );

      } catch {

        setMessage(
          '친구 요청을 보내지 못했습니다.',
        );
      }
    };


  /* =========================================================
   * 친구 삭제
   * ======================================================= */

  const handleRemove =
    async (
      friendId: number,
    ) => {

      try {

        setMessage(
          null,
        );

        await onRemoveFriend(
          friendId,
        );

        setMessage(
          '친구를 삭제했습니다.',
        );

      } catch {

        setMessage(
          '친구를 삭제하지 못했습니다.',
        );
      }
    };


  return (
    <Modal
      visible={
        visible
      }
      transparent
      animationType="fade"
      onRequestClose={
        onClose
      }
    >
      {/* =====================================================
          배경
      ===================================================== */}

      <Pressable
        style={
          styles.overlay
        }
        onPress={
          onClose
        }
      >
        {/* ===================================================
            모달 본체
        =================================================== */}

        <Pressable
          style={
            styles.modalCard
          }
          onPress={event => {
            event.stopPropagation();
          }}
        >
          {/* =================================================
              Header
          ================================================= */}

          <View
            style={
              styles.header
            }
          >
            <View>
              <Text
                style={
                  styles.title
                }
              >
                Friends
              </Text>

              <Text
                style={
                  styles.subtitle
                }
              >
                친구 {friends.length}명
              </Text>
            </View>


            <Pressable
              style={({ pressed }) => [
                styles.closeButton,

                pressed &&
                  styles.pressed,
              ]}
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


          {/* =================================================
              친구 추가
          ================================================= */}

          <View
            style={
              styles.addSection
            }
          >
            <Text
              style={
                styles.sectionTitle
              }
            >
              친구 추가
            </Text>

            <Text
              style={
                styles.description
              }
            >
              이메일로 친구 요청을 보낼 수 있어요.
            </Text>


            <View
              style={
                styles.inputRow
              }
            >
              <TextInput
                ref={
                  inputRef
                }
                value={
                  email
                }
                onChangeText={
                  setEmail
                }
                placeholder="친구 이메일"
                placeholderTextColor={
                  MUTED_GRAY
                }
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={
                  false
                }
                editable={
                  !actionLoading
                }
                returnKeyType="send"
                onSubmitEditing={() => {
                  void handleSend();
                }}
                style={
                  styles.input
                }
              />


              <Pressable
                disabled={
                  actionLoading
                }
                style={({ pressed }) => [
                  styles.addButton,

                  (
                    pressed ||
                    actionLoading
                  ) &&
                    styles.pressed,
                ]}
                onPress={() => {
                  void handleSend();
                }}
              >
                <Text
                  style={
                    styles.addButtonText
                  }
                >
                  요청
                </Text>
              </Pressable>
            </View>


            {(message ||
              error) && (
              <Text
                style={
                  styles.message
                }
              >
                {
                  message ??
                  error
                }
              </Text>
            )}
          </View>


          <View
            style={
              styles.divider
            }
          />


          {/* =================================================
              친구 목록
          ================================================= */}

          <View
            style={
              styles.friendSection
            }
          >
            <View
              style={
                styles.friendSectionHeader
              }
            >
              <Text
                style={
                  styles.sectionTitle
                }
              >
                내 친구
              </Text>

              <Text
                style={
                  styles.friendCount
                }
              >
                {friends.length}
              </Text>
            </View>


            {loading ? (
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
                  친구 목록을 불러오는 중이에요.
                </Text>
              </View>
            ) : friends.length ===
              0 ? (
              <View
                style={
                  styles.emptyBox
                }
              >
                <Text
                  style={
                    styles.emptyTitle
                  }
                >
                  아직 친구가 없어요.
                </Text>

                <Text
                  style={
                    styles.emptyText
                  }
                >
                  위에서 이메일로 친구를 추가해 보세요.
                </Text>
              </View>
            ) : (
              <View
                style={
                  styles.friendList
                }
              >
                {friends.map(
                  friend => (
                    <View
                      key={
                        friend.friendId
                      }
                      style={
                        styles.friendRow
                      }
                    >
                      <View
                        style={
                          styles.friendInfo
                        }
                      >
                        <View
                          style={
                            styles.avatar
                          }
                        >
                          <Text
                            style={
                              styles.avatarText
                            }
                          >
                            {
                              friend.nickname
                                ?.charAt(
                                  0,
                                )
                                .toUpperCase() ||
                              '?'
                            }
                          </Text>
                        </View>


                        <View
                          style={
                            styles.friendTextArea
                          }
                        >
                          <Text
                            style={
                              styles.friendName
                            }
                            numberOfLines={
                              1
                            }
                          >
                            {
                              friend.nickname
                            }
                          </Text>

                          <Text
                            style={
                              styles.friendEmail
                            }
                            numberOfLines={
                              1
                            }
                          >
                            {
                              friend.email
                            }
                          </Text>
                        </View>
                      </View>


                      <Pressable
                        disabled={
                          actionLoading
                        }
                        style={({ pressed }) => [
                          styles.deleteButton,

                          (
                            pressed ||
                            actionLoading
                          ) &&
                            styles.pressed,
                        ]}
                        onPress={() => {
                          void handleRemove(
                            friend.friendId,
                          );
                        }}
                      >
                        <Text
                          style={
                            styles.deleteText
                          }
                        >
                          삭제
                        </Text>
                      </Pressable>
                    </View>
                  ),
                )}
              </View>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}


const styles =
  StyleSheet.create({

    overlay: {
      flex:
        1,

      backgroundColor:
        'rgba(9, 25, 52, 0.30)',

      alignItems:
        'center',

      justifyContent:
        'center',

      padding:
        20,
    },


    modalCard: {
      width:
        '100%',

      maxWidth:
        520,

      maxHeight:
        '85%',

      padding:
        24,

      borderRadius:
        18,

      backgroundColor:
        Colors.white,

      borderWidth:
        1,

      borderColor:
        'rgba(0, 31, 97, 0.10)',

      shadowColor:
        '#000000',

      shadowOffset: {
        width:
          0,

        height:
          8,
      },

      shadowOpacity:
        0.14,

      shadowRadius:
        24,

      elevation:
        8,

      gap:
        20,
    },


    header: {
      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',
    },


    title: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        22,

      color:
        Colors.primary,
    },


    subtitle: {
      marginTop:
        4,

      fontFamily:
        FontFamily.regular,

      fontSize:
        12,

      color:
        MUTED_GRAY,
    },


    closeButton: {
      width:
        34,

      height:
        34,

      borderRadius:
        17,

      backgroundColor:
        '#F3F6FA',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    closeText: {
      marginTop:
        -2,

      fontFamily:
        FontFamily.regular,

      fontSize:
        24,

      color:
        Colors.primaryMuted,
    },


    addSection: {
      gap:
        8,
    },


    sectionTitle: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        15,

      color:
        Colors.primary,
    },


    description: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        12,

      color:
        MUTED_GRAY,
    },


    inputRow: {
      marginTop:
        4,

      flexDirection:
        'row',

      alignItems:
        'center',

      gap:
        8,
    },


    input: {
      flex:
        1,

      minWidth:
        0,

      height:
        44,

      paddingHorizontal:
        14,

      borderRadius:
        10,

      borderWidth:
        1,

      borderColor:
        'rgba(0, 31, 97, 0.16)',

      backgroundColor:
        Colors.white,

      fontFamily:
        FontFamily.regular,

      fontSize:
        13,

      color:
        Colors.primary,
    },


    addButton: {
      height:
        44,

      paddingHorizontal:
        18,

      borderRadius:
        10,

      backgroundColor:
        Colors.primary,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    addButtonText: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        12,

      color:
        Colors.white,
    },


    message: {
      marginTop:
        2,

      fontFamily:
        FontFamily.regular,

      fontSize:
        11,

      color:
        Colors.primaryMuted,
    },


    divider: {
      height:
        1,

      backgroundColor:
        'rgba(0, 31, 97, 0.08)',
    },


    friendSection: {
      gap:
        12,
    },


    friendSectionHeader: {
      flexDirection:
        'row',

      alignItems:
        'center',

      gap:
        7,
    },


    friendCount: {
      minWidth:
        22,

      height:
        22,

      paddingHorizontal:
        6,

      borderRadius:
        11,

      backgroundColor:
        '#EEF3FA',

      textAlign:
        'center',

      lineHeight:
        22,

      fontFamily:
        FontFamily.medium,

      fontSize:
        11,

      color:
        Colors.primaryMuted,
    },


    friendList: {
      gap:
        2,
    },


    friendRow: {
      minHeight:
        62,

      paddingVertical:
        8,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',

      gap:
        12,
    },


    friendInfo: {
      flex:
        1,

      minWidth:
        0,

      flexDirection:
        'row',

      alignItems:
        'center',

      gap:
        12,
    },


    avatar: {
      width:
        42,

      height:
        42,

      borderRadius:
        21,

      backgroundColor:
        '#EEF3FA',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    avatarText: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        14,

      color:
        Colors.primaryMuted,
    },


    friendTextArea: {
      flex:
        1,

      minWidth:
        0,
    },


    friendName: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        13,

      color:
        Colors.primary,
    },


    friendEmail: {
      marginTop:
        3,

      fontFamily:
        FontFamily.regular,

      fontSize:
        11,

      color:
        MUTED_GRAY,
    },


    deleteButton: {
      height:
        32,

      paddingHorizontal:
        12,

      borderRadius:
        8,

      borderWidth:
        1,

      borderColor:
        'rgba(175, 66, 66, 0.20)',

      backgroundColor:
        Colors.white,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    deleteText: {
      fontFamily:
        FontFamily.medium,

      fontSize:
        11,

      color:
        '#A84848',
    },


    emptyBox: {
      minHeight:
        90,

      borderRadius:
        12,

      backgroundColor:
        '#F8FAFD',

      alignItems:
        'center',

      justifyContent:
        'center',

      padding:
        20,
    },


    emptyTitle: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        13,

      color:
        Colors.primary,
    },


    emptyText: {
      marginTop:
        4,

      fontFamily:
        FontFamily.regular,

      fontSize:
        11,

      color:
        MUTED_GRAY,

      textAlign:
        'center',
    },


    pressed: {
      opacity:
        0.6,
    },
  });