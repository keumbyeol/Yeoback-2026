
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type TextInput,
} from 'react-native';
import axios from 'axios';

import { AuthButton } from '@/features/auth/components/AuthButton';
import {
  Toast,
  useToast,
} from '@/common/components/feedback/Toast';
import { LabeledInput } from '@/features/global/account/components/LabeledInput';
import { signup } from '@/api/auth';

export default function SignupScreen() {
  const router = useRouter();

  const { token: tokenParam } =
    useLocalSearchParams<{ token?: string | string[] }>();

  const token =
    typeof tokenParam === 'string'
      ? tokenParam.trim()
      : Array.isArray(tokenParam)
        ? tokenParam[0]?.trim() ?? ''
        : '';

  const { toast, showToast } = useToast();

  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const signingUpRef = useRef(false);

  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (signingUpRef.current) {
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedNickname = nickname.trim();

    if (
      !trimmedEmail ||
      !trimmedNickname ||
      !password ||
      !confirmPassword
    ) {
      showToast('모든 항목을 입력해주세요.');
      return;
    }

    if (password !== confirmPassword) {
      showToast('비밀번호가 일치하지 않습니다.');
      return;
    }

    try {
      signingUpRef.current = true;
      setLoading(true);

      await signup({
        email: trimmedEmail,
        password,
        nickname: trimmedNickname,
      });

      // 초대 링크로 가입한 경우 토큰을 유지합니다.
      // 일반 회원가입은 기존 로그인 화면으로 이동합니다.
      router.replace({
        pathname: '/auth/login',
        params: token ? { token } : {},
      });
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (
            error.response?.data as
              | { message?: string }
              | undefined
          )?.message ?? '회원가입에 실패했습니다.'
        : '회원가입에 실패했습니다.';

      showToast(message);
    } finally {
      signingUpRef.current = false;
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingVertical: 48,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-[440px] rounded-[16px] border border-border bg-white px-8 pb-12 pt-10">
          <View className="flex-row items-start justify-between">
            <Text className="font-nanum text-[30px] text-text">
              회원가입
            </Text>

            <Pressable
              onPress={() => router.back()}
              className="h-6 w-6 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel="닫기"
            >
              <Text className="font-pretendard text-[20px] text-text-muted">
                ×
              </Text>
            </Pressable>
          </View>

          {token ? (
            <Text className="mt-5 font-pretendard text-[13px] text-text-muted">
              초대 메일을 받은 이메일 주소로 가입해주세요.
            </Text>
          ) : null}

          <View className="mt-9 w-full gap-5">
            <LabeledInput
              label="이름"
              placeholder="이름을 입력해주세요"
              value={nickname}
              onChangeText={setNickname}
              returnKeyType="next"
              onSubmitEditing={() =>
                emailInputRef.current?.focus()
              }
            />

            <LabeledInput
              label="이메일"
              inputRef={emailInputRef}
              placeholder="이메일을 입력해주세요"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() =>
                passwordInputRef.current?.focus()
              }
            />

            <LabeledInput
              label="비밀번호"
              inputRef={passwordInputRef}
              secureTextEntry
              placeholder="비밀번호를 입력해주세요"
              value={password}
              onChangeText={setPassword}
              returnKeyType="next"
              onSubmitEditing={() =>
                confirmPasswordInputRef.current?.focus()
              }
            />

            <LabeledInput
              label="비밀번호 확인"
              inputRef={confirmPasswordInputRef}
              secureTextEntry
              placeholder="비밀번호를 다시 입력해주세요"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              returnKeyType="go"
              onSubmitEditing={() => {
                void handleSignup();
              }}
            />
          </View>

          <View className="mt-8 w-full">
            <AuthButton
              label={
                loading
                  ? '가입 중...'
                  : '회원가입'
              }
              variant="filled"
              style={{
                width: '100%',
                height: 44,
                borderRadius: 8,
              }}
              onPress={handleSignup}
              disabled={loading}
            />
          </View>

          <View className="mt-7 flex-row flex-wrap items-center justify-center gap-1.5">
            <Text className="font-pretendard-extralight text-[13px] text-text">
              이미 계정이 있으신가요?
            </Text>

            <Pressable
              onPress={() =>
                router.replace({
                  pathname: '/auth/login',
                  params: token ? { token } : {},
                })
              }
            >
              <Text className="font-pretendard text-[13px] text-text underline">
                로그인
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {toast ? (
        <Toast
          key={toast.key}
          message={toast.message}
        />
      ) : null}
    </View>
  );
}
