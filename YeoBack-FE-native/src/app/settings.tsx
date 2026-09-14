import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useCallback,
  useState,
} from 'react';

import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  Ionicons,
} from '@expo/vector-icons';

import * as ImagePicker from 'expo-image-picker';

import {
  changeMyPassword,
  getMyPage,
  updateMyProfile,
  uploadProfileImage,
  uploadProfileImageFile,
  type MyPageResponse,
} from '@/api/auth';

import {
  AppShell,
} from '@/components/common/AppShell';

import {
  SettingsCard,
} from '@/components/settings/SettingsCard';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';


const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,

  ...(width !== undefined
    ? { width }
    : {}),

  ...(height !== undefined
    ? { height }
    : {}),
});


const PALE_BLUE =
  '#ACCEFE';


export default function SettingsScreen() {

  /* =========================================================
   * User
   * ======================================================= */

  const [
    me,
    setMe,
  ] =
    useState<MyPageResponse | null>(
      null,
    );


  const [
    nickname,
    setNickname,
  ] =
    useState(
      '',
    );


  const [
    profileImage,
    setProfileImage,
  ] =
    useState<string | null>(
      null,
    );


  /**
   * 사진 선택 직후 바로 보여주는 로컬 미리보기
   */
  const [
    profilePreviewUri,
    setProfilePreviewUri,
  ] =
    useState<string | null>(
      null,
    );


  const [
    profileImageError,
    setProfileImageError,
  ] =
    useState(
      false,
    );


  /* =========================================================
   * Password
   * ======================================================= */

  const [
    currentPassword,
    setCurrentPassword,
  ] =
    useState(
      '',
    );


  const [
    newPassword,
    setNewPassword,
  ] =
    useState(
      '',
    );


  const [
    confirmPassword,
    setConfirmPassword,
  ] =
    useState(
      '',
    );


  /* =========================================================
   * Loading
   * ======================================================= */

  const [
    loading,
    setLoading,
  ] =
    useState(
      true,
    );


  const [
    profileSaving,
    setProfileSaving,
  ] =
    useState(
      false,
    );


  const [
    imageUploading,
    setImageUploading,
  ] =
    useState(
      false,
    );


  const [
    passwordSaving,
    setPasswordSaving,
  ] =
    useState(
      false,
    );


  /* =========================================================
   * Message
   * ======================================================= */

  const [
    message,
    setMessage,
  ] =
    useState(
      '',
    );


  const [
    messageType,
    setMessageType,
  ] =
    useState<
      'success' | 'error'
    >(
      'success',
    );


  /* =========================================================
   * Hover
   * ======================================================= */

  const [
    backButtonHovered,
    setBackButtonHovered,
  ] =
    useState(
      false,
    );


  const [
    imageButtonHovered,
    setImageButtonHovered,
  ] =
    useState(
      false,
    );


  const [
    profileButtonHovered,
    setProfileButtonHovered,
  ] =
    useState(
      false,
    );


  const [
    passwordButtonHovered,
    setPasswordButtonHovered,
  ] =
    useState(
      false,
    );


  /* =========================================================
   * Load User
   * ======================================================= */

  useFocusEffect(
    useCallback(
      () => {

        let cancelled =
          false;


        const load =
          async () => {

            setLoading(
              true,
            );


            try {

              const data =
                await getMyPage();


              if (
                cancelled
              ) {
                return;
              }


              console.log(
                '설정 프로필 이미지 URL:',
                data.profileImage,
              );


              setMe(
                data,
              );


              setNickname(
                data.nickname ?? '',
              );


              setProfileImage(
                data.profileImage ?? null,
              );


              setProfilePreviewUri(
                null,
              );


              setProfileImageError(
                false,
              );

            } catch (
              error
            ) {

              console.error(
                '설정 사용자 정보 조회 실패:',
                error,
              );


              if (
                !cancelled
              ) {

                setMessageType(
                  'error',
                );


                setMessage(
                  '사용자 정보를 불러오지 못했습니다.',
                );
              }

            } finally {

              if (
                !cancelled
              ) {

                setLoading(
                  false,
                );
              }
            }
          };


        void load();


        return () => {

          cancelled =
            true;
        };
      },
      [],
    ),
  );


  /* =========================================================
   * Back
   * ======================================================= */

  const handleBack =
    () => {

      if (
        router.canGoBack()
      ) {

        router.back();

        return;
      }


      router.replace(
        '/mypage',
      );
    };


  /* =========================================================
   * Profile Image
   * ======================================================= */

  const handlePickProfileImage =
    async () => {

      try {

        setMessage(
          '',
        );


        const result =
          await ImagePicker.launchImageLibraryAsync(
            {
              mediaTypes: [
                'images',
              ],

              allowsEditing:
                true,

              aspect: [
                1,
                1,
              ],

              quality:
                0.85,
            },
          );


        if (
          result.canceled ||
          !result.assets?.length
        ) {

          return;
        }


        const asset =
          result.assets[0];


        /**
         * 업로드 전에 로컬 사진부터 표시
         */
        setProfilePreviewUri(
          asset.uri,
        );


        setProfileImageError(
          false,
        );


        setImageUploading(
          true,
        );


        let imageUrl:
          string;


        /* =====================================================
         * Web
         * =================================================== */

        if (
          Platform.OS === 'web' &&
          asset.file
        ) {

          const uploaded =
            await uploadProfileImageFile(
              asset.file,
            );


          imageUrl =
            uploaded.imageUrl;

        }

        /* =====================================================
         * Native
         * =================================================== */

        else {

          const uploaded =
            await uploadProfileImage(
              {
                uri:
                  asset.uri,

                name:
                  asset.fileName ??
                  `profile-${Date.now()}.jpg`,

                type:
                  asset.mimeType ??
                  'image/jpeg',
              },
            );


          imageUrl =
            uploaded.imageUrl;
        }


        console.log(
          '업로드된 프로필 이미지 URL:',
          imageUrl,
        );


        /**
         * User.profileImage에 URL 저장
         */
        const updated =
          await updateMyProfile(
            {
              profileImage:
                imageUrl,
            },
          );


        console.log(
          '저장된 profileImage:',
          updated.profileImage,
        );


        setMe(
          updated,
        );


        setProfileImage(
          updated.profileImage,
        );


        setProfileImageError(
          false,
        );


        setMessageType(
          'success',
        );


        setMessage(
          '프로필 사진이 변경되었습니다.',
        );

      } catch (
        error
      ) {

        console.error(
          '프로필 이미지 변경 실패:',
          error,
        );


        setMessageType(
          'error',
        );


        setMessage(
          '프로필 사진 변경에 실패했습니다.',
        );

      } finally {

        setImageUploading(
          false,
        );
      }
    };


  /* =========================================================
   * Nickname
   * ======================================================= */

  const handleSaveProfile =
    async () => {

      const trimmedNickname =
        nickname.trim();


      if (
        !trimmedNickname
      ) {

        setMessageType(
          'error',
        );


        setMessage(
          '이름을 입력해주세요.',
        );


        return;
      }


      try {

        setProfileSaving(
          true,
        );


        setMessage(
          '',
        );


        const updated =
          await updateMyProfile(
            {
              nickname:
                trimmedNickname,
            },
          );


        setMe(
          updated,
        );


        setNickname(
          updated.nickname,
        );


        setProfileImage(
          updated.profileImage,
        );


        setMessageType(
          'success',
        );


        setMessage(
          '프로필 정보가 저장되었습니다.',
        );

      } catch (
        error
      ) {

        console.error(
          '프로필 저장 실패:',
          error,
        );


        setMessageType(
          'error',
        );


        setMessage(
          '프로필 저장에 실패했습니다.',
        );

      } finally {

        setProfileSaving(
          false,
        );
      }
    };


  /* =========================================================
   * Password
   * ======================================================= */

  const handleChangePassword =
    async () => {

      if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword
      ) {

        setMessageType(
          'error',
        );


        setMessage(
          '비밀번호를 모두 입력해주세요.',
        );


        return;
      }


      if (
        newPassword !==
        confirmPassword
      ) {

        setMessageType(
          'error',
        );


        setMessage(
          '새 비밀번호가 일치하지 않습니다.',
        );


        return;
      }


      if (
        newPassword.length <
        4
      ) {

        setMessageType(
          'error',
        );


        setMessage(
          '새 비밀번호를 4자 이상 입력해주세요.',
        );


        return;
      }


      try {

        setPasswordSaving(
          true,
        );


        setMessage(
          '',
        );


        await changeMyPassword(
          {
            currentPassword,
            newPassword,
          },
        );


        setCurrentPassword(
          '',
        );


        setNewPassword(
          '',
        );


        setConfirmPassword(
          '',
        );


        setMessageType(
          'success',
        );


        setMessage(
          '비밀번호가 변경되었습니다.',
        );

      } catch (
        error
      ) {

        console.error(
          '비밀번호 변경 실패:',
          error,
        );


        setMessageType(
          'error',
        );


        setMessage(
          '현재 비밀번호를 확인해주세요.',
        );

      } finally {

        setPasswordSaving(
          false,
        );
      }
    };


  /* =========================================================
   * Derived Data
   * ======================================================= */

  const profileInitial =
    (
      nickname.trim() ||
      me?.nickname ||
      'U'
    )
      .charAt(
        0,
      )
      .toUpperCase();


  const displayedProfileImage =
    profilePreviewUri ||
    profileImage;


  return (
    <AppShell
      contentWidth={
        1343
      }
      contentHeight={
        954
      }
    >
      <ScrollView
        style={
          styles.fill
        }
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={
          false
        }
      >
        <View
          style={
            styles.screen
          }
        >
          {/* ===================================================
              Header
          =================================================== */}

          <Pressable
            onPress={
              handleBack
            }
            onHoverIn={() => {

              setBackButtonHovered(
                true,
              );
            }}
            onHoverOut={() => {

              setBackButtonHovered(
                false,
              );
            }}
            style={({
              pressed,
            }) => [
              styles.backButton,

              backButtonHovered &&
                styles.backButtonHover,

              pressed &&
                styles.backButtonPressed,
            ]}
          >
            <Ionicons
              name="chevron-back"
              size={
                24
              }
              color={
                Colors.primary
              }
            />
          </Pressable>


          <Text
            style={[
              abs(
                165,
                74,
                200,
                40,
              ),

              styles.title,
            ]}
          >
            설정
          </Text>


          <Text
            style={[
              abs(
                165,
                122,
                430,
                24,
              ),

              styles.subtitle,
            ]}
          >
            내 계정과 프로필 정보를 관리하세요
          </Text>


          {/* ===================================================
              Message
          =================================================== */}

          {message ? (
            <View
              style={[
                abs(
                  813,
                  102,
                  438,
                  42,
                ),

                styles.messageBox,

                messageType ===
                'error'
                  ? styles.errorMessage
                  : styles.successMessage,
              ]}
            >
              <Text
                style={[
                  styles.messageText,

                  messageType ===
                  'error'
                    ? styles.errorMessageText
                    : styles.successMessageText,
                ]}
              >
                {
                  message
                }
              </Text>
            </View>
          ) : null}


          {/* ===================================================
              Profile Settings
          =================================================== */}

          <SettingsCard
            left={
              165
            }
            top={
              178
            }
            width={
              1086
            }
            height={
              292
            }
            title="프로필 설정"
            subtitle="프로필 사진과 이름을 관리하세요"
          >
            {/* Avatar */}

            <View
              style={[
                abs(
                  58,
                  112,
                  112,
                  132,
                ),

                styles.avatarArea,
              ]}
            >
              <View
                style={
                  styles.avatar
                }
              >
                {displayedProfileImage &&
                !profileImageError ? (
                  <Image
                    source={{
                      uri:
                        displayedProfileImage,
                    }}
                    style={
                      styles.avatarImage
                    }
                    resizeMode="cover"
                    onLoad={() => {

                      console.log(
                        '프로필 이미지 로드 성공:',
                        displayedProfileImage,
                      );
                    }}
                    onError={(
                      event,
                    ) => {

                      console.warn(
                        '프로필 이미지 로드 실패:',
                        displayedProfileImage,
                        event.nativeEvent,
                      );


                      if (
                        !profilePreviewUri
                      ) {

                        setProfileImageError(
                          true,
                        );
                      }
                    }}
                  />
                ) : (
                  <Text
                    style={
                      styles.avatarInitial
                    }
                  >
                    {
                      profileInitial
                    }
                  </Text>
                )}
              </View>


              <Pressable
                onPress={
                  handlePickProfileImage
                }
                disabled={
                  imageUploading
                }
                onHoverIn={() => {

                  setImageButtonHovered(
                    true,
                  );
                }}
                onHoverOut={() => {

                  setImageButtonHovered(
                    false,
                  );
                }}
                style={({
                  pressed,
                }) => [
                  styles.imageButton,

                  imageButtonHovered &&
                    styles.imageButtonHover,

                  pressed &&
                    styles.buttonPressed,

                  imageUploading &&
                    styles.disabledButton,
                ]}
              >
                <Text
                  style={
                    styles.imageButtonText
                  }
                >
                  {imageUploading
                    ? '업로드 중'
                    : '사진 변경'}
                </Text>
              </Pressable>
            </View>


            {/* Nickname */}

            <View
              style={
                abs(
                  205,
                  94,
                  250,
                  90,
                )
              }
            >
              <Text
                style={
                  styles.label
                }
              >
                이름
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  nickname
                }
                onChangeText={
                  setNickname
                }
                placeholder="이름"
                placeholderTextColor={
                  '#A7A7A7'
                }
              />
            </View>


            {/* Email */}

            <View
              style={
                abs(
                  490,
                  94,
                  330,
                  90,
                )
              }
            >
              <Text
                style={
                  styles.label
                }
              >
                이메일
              </Text>

              <TextInput
                style={[
                  styles.input,
                  styles.disabledInput,
                ]}
                value={
                  me?.email ??
                  ''
                }
                editable={
                  false
                }
              />

              <Text
                style={
                  styles.helperText
                }
              >
                이메일 변경은 추후 지원 예정이에요.
              </Text>
            </View>


            {/* Save Profile */}

            <Pressable
              onPress={
                handleSaveProfile
              }
              disabled={
                profileSaving ||
                loading
              }
              onHoverIn={() => {

                setProfileButtonHovered(
                  true,
                );
              }}
              onHoverOut={() => {

                setProfileButtonHovered(
                  false,
                );
              }}
              style={({
                pressed,
              }) => [
                abs(
                  860,
                  120,
                  150,
                  38,
                ),

                styles.primaryButton,

                profileButtonHovered &&
                  styles.primaryButtonHover,

                pressed &&
                  styles.buttonPressed,

                (
                  profileSaving ||
                  loading
                ) &&
                  styles.disabledButton,
              ]}
            >
              <Text
                style={
                  styles.primaryButtonText
                }
              >
                {profileSaving
                  ? '저장 중...'
                  : '프로필 저장'}
              </Text>
            </Pressable>
          </SettingsCard>


          {/* ===================================================
              Password Settings
          =================================================== */}

          <SettingsCard
            left={
              165
            }
            top={
              493
            }
            width={
              1086
            }
            height={
              275
            }
            title="비밀번호 변경"
            subtitle="계정 보호를 위해 비밀번호를 안전하게 관리하세요"
          >
            {/* Current Password */}

            <View
              style={
                abs(
                  58,
                  96,
                  260,
                  90,
                )
              }
            >
              <Text
                style={
                  styles.label
                }
              >
                현재 비밀번호
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  currentPassword
                }
                onChangeText={
                  setCurrentPassword
                }
                secureTextEntry
                placeholder="현재 비밀번호"
                placeholderTextColor={
                  '#A7A7A7'
                }
              />
            </View>


            {/* New Password */}

            <View
              style={
                abs(
                  348,
                  96,
                  260,
                  90,
                )
              }
            >
              <Text
                style={
                  styles.label
                }
              >
                새 비밀번호
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  newPassword
                }
                onChangeText={
                  setNewPassword
                }
                secureTextEntry
                placeholder="새 비밀번호"
                placeholderTextColor={
                  '#A7A7A7'
                }
              />
            </View>


            {/* Confirm Password */}

            <View
              style={
                abs(
                  638,
                  96,
                  260,
                  90,
                )
              }
            >
              <Text
                style={
                  styles.label
                }
              >
                새 비밀번호 확인
              </Text>

              <TextInput
                style={
                  styles.input
                }
                value={
                  confirmPassword
                }
                onChangeText={
                  setConfirmPassword
                }
                secureTextEntry
                placeholder="비밀번호 다시 입력"
                placeholderTextColor={
                  '#A7A7A7'
                }
              />
            </View>


            {/* Change Password */}

            <Pressable
              onPress={
                handleChangePassword
              }
              disabled={
                passwordSaving
              }
              onHoverIn={() => {

                setPasswordButtonHovered(
                  true,
                );
              }}
              onHoverOut={() => {

                setPasswordButtonHovered(
                  false,
                );
              }}
              style={({
                pressed,
              }) => [
                abs(
                  870,
                  194,
                  140,
                  38,
                ),

                styles.primaryButton,

                passwordButtonHovered &&
                  styles.primaryButtonHover,

                pressed &&
                  styles.buttonPressed,

                passwordSaving &&
                  styles.disabledButton,
              ]}
            >
              <Text
                style={
                  styles.primaryButtonText
                }
              >
                {passwordSaving
                  ? '변경 중...'
                  : '비밀번호 변경'}
              </Text>
            </Pressable>
          </SettingsCard>


          {/* ===================================================
              Settlement Account
          =================================================== */}

          <SettingsCard
            left={
              165
            }
            top={
              791
            }
            width={
              1086
            }
            height={
              160
            }
            title="정산 계좌"
            subtitle="여행 정산에 사용할 계좌를 관리하세요"
          >
            <View
              style={
                abs(
                  58,
                  96,
                  650,
                  40,
                )
              }
            >
              <Text
                style={
                  styles.accountDescription
                }
              >
                정산 계좌 기능은 다음 단계에서 연결할 예정입니다.
              </Text>
            </View>


            <View
              style={[
                abs(
                  890,
                  91,
                  120,
                  36,
                ),

                styles.preparingBadge,
              ]}
            >
              <Text
                style={
                  styles.preparingBadgeText
                }
              >
                준비 중
              </Text>
            </View>
          </SettingsCard>
        </View>
      </ScrollView>
    </AppShell>
  );
}


const styles =
  StyleSheet.create({

    fill: {
      flex: 1,
    },


    scrollContent: {
      minHeight: 1000,
    },


    screen: {
      width: 1343,
      height: 990,
      position: 'relative',
    },


    /* =======================================================
     * Header
     * ===================================================== */

    backButton: {
      position: 'absolute',

      left: 112,
      top: 69,

      width: 38,
      height: 38,

      borderRadius: 19,

      alignItems: 'center',
      justifyContent: 'center',

      backgroundColor:
        'rgba(48, 124, 246, 0.06)',

      borderWidth: 1,

      borderColor:
        'rgba(48, 124, 246, 0.12)',
    },


    backButtonHover: {
      backgroundColor:
        'rgba(48, 124, 246, 0.12)',

      borderColor:
        'rgba(48, 124, 246, 0.22)',
    },


    backButtonPressed: {
      backgroundColor:
        'rgba(48, 124, 246, 0.18)',

      transform: [
        {
          scale: 0.94,
        },
      ],
    },


    title: {
      fontFamily:
        FontFamily.logo,

      fontSize:
        28,

      color:
        Colors.primary,
    },


    subtitle: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        18,

      color:
        Colors.textBody,
    },


    /* =======================================================
     * Form
     * ===================================================== */

    label: {
      fontFamily:
        FontFamily.medium,

      fontSize:
        14,

      color:
        Colors.textBody,

      marginBottom:
        8,
    },


    input: {
      width:
        '100%',

      height:
        38,

      borderWidth:
        1,

      borderColor:
        'rgba(0, 31, 97, 0.22)',

      borderRadius:
        8,

      backgroundColor:
        'rgba(255, 255, 255, 0.85)',

      paddingHorizontal:
        12,

      fontFamily:
        FontFamily.regular,

      fontSize:
        14,

      color:
        Colors.primary,
    },


    disabledInput: {
      backgroundColor:
        'rgba(235, 239, 246, 0.8)',

      color:
        '#7E8795',
    },


    helperText: {
      marginTop:
        6,

      fontFamily:
        FontFamily.regular,

      fontSize:
        11,

      color:
        '#9C9C9C',
    },


    /* =======================================================
     * Avatar
     * ===================================================== */

    avatarArea: {
      alignItems:
        'center',
    },


    avatar: {
      width:
        84,

      height:
        84,

      borderRadius:
        42,

      backgroundColor:
        '#EEF2F7',

      borderWidth:
        1,

      borderColor:
        'rgba(0, 31, 97, 0.10)',

      alignItems:
        'center',

      justifyContent:
        'center',

      overflow:
        'hidden',
    },


    avatarImage: {
      width:
        '100%',

      height:
        '100%',
    },


    avatarInitial: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        27,

      color:
        Colors.primaryMuted,
    },


    imageButton: {
      marginTop:
        10,

      height:
        30,

      paddingHorizontal:
        14,

      borderRadius:
        7,

      borderWidth:
        1,

      borderColor:
        'rgba(48, 124, 246, 0.18)',

      backgroundColor:
        'rgba(48, 124, 246, 0.10)',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    imageButtonHover: {
      backgroundColor:
        'rgba(48, 124, 246, 0.18)',

      borderColor:
        'rgba(48, 124, 246, 0.35)',
    },


    imageButtonText: {
      fontFamily:
        FontFamily.medium,

      fontSize:
        12,

      color:
        Colors.primary,
    },


    /* =======================================================
     * Main Buttons
     * ===================================================== */

    primaryButton: {
      backgroundColor:
        PALE_BLUE,

      borderRadius:
        8,

      borderWidth:
        1,

      borderColor:
        PALE_BLUE,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    primaryButtonHover: {
      backgroundColor:
        '#8DBBFA',

      borderColor:
        '#78ABF4',
    },


    primaryButtonText: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        14,

      color:
        Colors.white,
    },


    buttonPressed: {
      opacity:
        0.76,

      transform: [
        {
          scale: 0.98,
        },
      ],
    },


    disabledButton: {
      opacity:
        0.5,
    },


    /* =======================================================
     * Message
     * ===================================================== */

    messageBox: {
      borderRadius:
        8,

      paddingHorizontal:
        15,

      alignItems:
        'center',

      justifyContent:
        'center',

      borderWidth:
        1,
    },


    successMessage: {
      backgroundColor:
        'rgba(48, 124, 246, 0.06)',

      borderColor:
        'rgba(48, 124, 246, 0.16)',
    },


    errorMessage: {
      backgroundColor:
        'rgba(220, 70, 70, 0.06)',

      borderColor:
        'rgba(220, 70, 70, 0.18)',
    },


    messageText: {
      fontFamily:
        FontFamily.medium,

      fontSize:
        13,
    },


    successMessageText: {
      color:
        Colors.primary,
    },


    errorMessageText: {
      color:
        '#C34D4D',
    },


    /* =======================================================
     * Settlement
     * ===================================================== */

    accountDescription: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        14,

      color:
        '#8A919C',
    },


    preparingBadge: {
      borderRadius:
        18,

      backgroundColor:
        'rgba(0, 31, 97, 0.07)',

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    preparingBadgeText: {
      fontFamily:
        FontFamily.medium,

      fontSize:
        12,

      color:
        Colors.primary,
    },
  });