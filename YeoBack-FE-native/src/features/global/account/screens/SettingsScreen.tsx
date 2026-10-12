
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import {
  changeMyPassword,
  getMyPage,
  updateMyProfile,
  uploadProfileImage,
  uploadProfileImageFile,
  type MyPageResponse,
} from '@/api/auth';
import { AppShell } from '@/common/components/layout/AppShell';

const INPUT_CLASS =
  'h-[38px] w-full rounded-lg border border-[rgba(0,31,97,0.22)] bg-white/85 px-3 font-pretendard text-[14px] text-text';

const LABEL_CLASS =
  'mb-2 font-pretendard-medium text-[14px] text-text';

const PRIMARY_BUTTON_CLASS =
  'h-[38px] min-w-[140px] items-center justify-center rounded-lg border border-[#ACCEFE] bg-[#ACCEFE] px-4 active:opacity-75';

function SettingSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <View className="w-full rounded-card border border-border bg-surface p-5 tablet:p-8">
      <View className="gap-1.5">
        <Text className="font-pretendard-semibold text-[20px] text-text">
          {title}
        </Text>
        <Text className="font-pretendard text-[13px] text-text-secondary">
          {subtitle}
        </Text>
      </View>

      <View className="mt-7">{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const [me, setMe] = useState<MyPageResponse | null>(null);
  const [nickname, setNickname] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profilePreviewUri, setProfilePreviewUri] = useState<string | null>(null);
  const [profileImageError, setProfileImageError] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      const load = async () => {
        setLoading(true);

        try {
          const data = await getMyPage();
          if (cancelled) return;

          console.log('설정 프로필 이미지 URL:', data.profileImage);

          setMe(data);
          setNickname(data.nickname ?? '');
          setProfileImage(data.profileImage ?? null);
          setProfilePreviewUri(null);
          setProfileImageError(false);
        } catch (error) {
          console.error('설정 사용자 정보 조회 실패:', error);

          if (!cancelled) {
            setMessageType('error');
            setMessage('사용자 정보를 불러오지 못했습니다.');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      };

      void load();

      return () => {
        cancelled = true;
      };
    }, []),
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/global/account/mypage');
  };

  const handlePickProfileImage = async () => {
    try {
      setMessage('');

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];

      setProfilePreviewUri(asset.uri);
      setProfileImageError(false);
      setImageUploading(true);

      let imageUrl: string;

      if (Platform.OS === 'web' && asset.file) {
        const uploaded = await uploadProfileImageFile(asset.file);
        imageUrl = uploaded.imageUrl;
      } else {
        const uploaded = await uploadProfileImage({
          uri: asset.uri,
          name: asset.fileName ?? `profile-${Date.now()}.jpg`,
          type: asset.mimeType ?? 'image/jpeg',
        });

        imageUrl = uploaded.imageUrl;
      }

      console.log('업로드된 프로필 이미지 URL:', imageUrl);

      const updated = await updateMyProfile({
        profileImage: imageUrl,
      });

      console.log('저장된 profileImage:', updated.profileImage);

      setMe(updated);
      setProfileImage(updated.profileImage);
      setProfileImageError(false);
      setMessageType('success');
      setMessage('프로필 사진이 변경되었습니다.');
    } catch (error) {
      console.error('프로필 이미지 변경 실패:', error);
      setMessageType('error');
      setMessage('프로필 사진 변경에 실패했습니다.');
    } finally {
      setImageUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    const trimmedNickname = nickname.trim();

    if (!trimmedNickname) {
      setMessageType('error');
      setMessage('이름을 입력해주세요.');
      return;
    }

    try {
      setProfileSaving(true);
      setMessage('');

      const updated = await updateMyProfile({
        nickname: trimmedNickname,
      });

      setMe(updated);
      setNickname(updated.nickname);
      setProfileImage(updated.profileImage);
      setMessageType('success');
      setMessage('프로필 정보가 저장되었습니다.');
    } catch (error) {
      console.error('프로필 저장 실패:', error);
      setMessageType('error');
      setMessage('프로필 저장에 실패했습니다.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessageType('error');
      setMessage('비밀번호를 모두 입력해주세요.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessageType('error');
      setMessage('새 비밀번호가 일치하지 않습니다.');
      return;
    }

    if (newPassword.length < 4) {
      setMessageType('error');
      setMessage('새 비밀번호를 4자 이상 입력해주세요.');
      return;
    }

    try {
      setPasswordSaving(true);
      setMessage('');

      await changeMyPassword({
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessageType('success');
      setMessage('비밀번호가 변경되었습니다.');
    } catch (error) {
      console.error('비밀번호 변경 실패:', error);
      setMessageType('error');
      setMessage('현재 비밀번호를 확인해주세요.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const profileInitial = (
    nickname.trim() ||
    me?.nickname ||
    'U'
  )
    .charAt(0)
    .toUpperCase();

  const displayedProfileImage = profilePreviewUri || profileImage;

  return (
    <AppShell
      activeRoute="/global/account/settings"
      mode="global"
      flexContent
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full items-center px-5 pb-12 pt-8 tablet:px-8">
          <View className="w-full max-w-[1086px]">
            <View className="mb-8 flex-row items-start gap-4">
              <Pressable
                onPress={handleBack}
                className="h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[rgba(48,124,246,0.12)] bg-[rgba(48,124,246,0.06)] active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel="뒤로 가기"
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color="#253449"
                />
              </Pressable>

              <View className="min-w-0 flex-1 gap-2">
                <Text className="font-nanum text-[28px] text-text">
                  설정
                </Text>

                <Text className="font-pretendard text-[18px] text-text">
                  내 계정과 프로필 정보를 관리하세요
                </Text>
              </View>
            </View>

            {message !== '' && (
              <View
                className={`mb-5 min-h-[42px] w-full justify-center rounded-lg border px-[15px] ${
                  messageType === 'error'
                    ? 'border-[rgba(220,70,70,0.18)] bg-[rgba(220,70,70,0.06)]'
                    : 'border-[rgba(48,124,246,0.16)] bg-[rgba(48,124,246,0.06)]'
                }`}
              >
                <Text
                  className={`font-pretendard-medium text-[13px] ${
                    messageType === 'error'
                      ? 'text-[#C34D4D]'
                      : 'text-text'
                  }`}
                >
                  {message}
                </Text>
              </View>
            )}

            <View className="gap-[23px]">
              <SettingSection
                title="프로필 설정"
                subtitle="프로필 사진과 이름을 관리하세요"
              >
                <View className="flex-row flex-wrap items-start gap-6 tablet:gap-9">
                  <View className="w-[112px] items-center">
                    <View className="h-[84px] w-[84px] items-center justify-center overflow-hidden rounded-full border border-[rgba(0,31,97,0.10)] bg-[#EEF2F7]">
                      {displayedProfileImage && !profileImageError ? (
                        <Image
                          source={{ uri: displayedProfileImage }}
                          style={{
                            width: 84,
                            height: 84,
                          }}
                          resizeMode="cover"
                          onLoad={() => {
                            console.log(
                              '프로필 이미지 로드 성공:',
                              displayedProfileImage,
                            );
                          }}
                          onError={(event) => {
                            console.warn(
                              '프로필 이미지 로드 실패:',
                              displayedProfileImage,
                              event.nativeEvent,
                            );

                            if (!profilePreviewUri) {
                              setProfileImageError(true);
                            }
                          }}
                        />
                      ) : (
                        <Text className="font-pretendard-semibold text-[27px] text-text-muted">
                          {profileInitial}
                        </Text>
                      )}
                    </View>

                    <Pressable
                      onPress={handlePickProfileImage}
                      disabled={imageUploading}
                      className={`mt-2.5 h-[30px] items-center justify-center rounded-[7px] border border-[rgba(48,124,246,0.18)] bg-[rgba(48,124,246,0.10)] px-[14px] active:opacity-70 ${
                        imageUploading ? 'opacity-50' : ''
                      }`}
                    >
                      <Text className="font-pretendard-medium text-[12px] text-text">
                        {imageUploading ? '업로드 중' : '사진 변경'}
                      </Text>
                    </Pressable>
                  </View>

                  <View className="min-w-[180px] flex-1 gap-4">
                    <View>
                      <Text className={LABEL_CLASS}>이름</Text>
                      <TextInput
                        className={INPUT_CLASS}
                        value={nickname}
                        onChangeText={setNickname}
                        placeholder="이름"
                        placeholderTextColor="#A7A7A7"
                      />
                    </View>

                    <View>
                      <Text className={LABEL_CLASS}>이메일</Text>
                      <TextInput
                        className={`${INPUT_CLASS} bg-[#EBEFF6] text-text-muted`}
                        value={me?.email ?? ''}
                        editable={false}
                      />
                      <Text className="mt-1.5 font-pretendard text-[11px] text-text-muted">
                        이메일 변경은 추후 지원 예정이에요.
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={handleSaveProfile}
                    disabled={profileSaving || loading}
                    className={`${PRIMARY_BUTTON_CLASS} self-end ${
                      profileSaving || loading ? 'opacity-50' : ''
                    }`}
                  >
                    <Text className="font-pretendard-semibold text-[14px] text-white">
                      {profileSaving ? '저장 중...' : '프로필 저장'}
                    </Text>
                  </Pressable>
                </View>
              </SettingSection>

              <SettingSection
                title="비밀번호 변경"
                subtitle="계정 보호를 위해 비밀번호를 안전하게 관리하세요"
              >
                <View className="flex-row flex-wrap items-end gap-5">
                  <View className="min-w-[180px] flex-1">
                    <Text className={LABEL_CLASS}>현재 비밀번호</Text>
                    <TextInput
                      className={INPUT_CLASS}
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      secureTextEntry
                      placeholder="현재 비밀번호"
                      placeholderTextColor="#A7A7A7"
                    />
                  </View>

                  <View className="min-w-[180px] flex-1">
                    <Text className={LABEL_CLASS}>새 비밀번호</Text>
                    <TextInput
                      className={INPUT_CLASS}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry
                      placeholder="새 비밀번호"
                      placeholderTextColor="#A7A7A7"
                    />
                  </View>

                  <View className="min-w-[180px] flex-1">
                    <Text className={LABEL_CLASS}>새 비밀번호 확인</Text>
                    <TextInput
                      className={INPUT_CLASS}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry
                      placeholder="비밀번호 다시 입력"
                      placeholderTextColor="#A7A7A7"
                    />
                  </View>

                  <Pressable
                    onPress={handleChangePassword}
                    disabled={passwordSaving}
                    className={`${PRIMARY_BUTTON_CLASS} ${
                      passwordSaving ? 'opacity-50' : ''
                    }`}
                  >
                    <Text className="font-pretendard-semibold text-[14px] text-white">
                      {passwordSaving ? '변경 중...' : '비밀번호 변경'}
                    </Text>
                  </Pressable>
                </View>
              </SettingSection>

              <SettingSection
                title="정산 계좌"
                subtitle="여행 정산에 사용할 계좌를 관리하세요"
              >
                <View className="flex-row flex-wrap items-center justify-between gap-4">
                  <Text className="font-pretendard text-[14px] text-text-muted">
                    정산 계좌 기능은 다음 단계에서 연결할 예정입니다.
                  </Text>

                  <View className="h-9 w-[120px] items-center justify-center rounded-full bg-[rgba(0,31,97,0.07)]">
                    <Text className="font-pretendard-medium text-[12px] text-text">
                      준비 중
                    </Text>
                  </View>
                </View>
              </SettingSection>
            </View>
          </View>
        </View>
      </ScrollView>
    </AppShell>
  );
}
