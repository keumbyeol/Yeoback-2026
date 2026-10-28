import { useRouter } from 'expo-router';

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

import { useAuth } from '@/lib/auth/AuthContext';

// =============================================================================
// Error Message Helper
// =============================================================================

function getLoginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT'
    ) {
      return '서버 응답 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.';
    }

    if (!error.response) {
      return '서버에 연결할 수 없습니다. 네트워크 상태를 확인해주세요.';
    }

    const status = error.response.status;

    const responseData = error.response.data as
      | { message?: string }
      | undefined;

    if (
      responseData?.message &&
      typeof responseData.message === 'string'
    ) {
      return responseData.message;
    }

    if (status === 400 || status === 401) {
      return '이메일 또는 비밀번호가 올바르지 않습니다.';
    }

    if (status === 403) {
      return '로그인 요청이 거부되었습니다.';
    }

    if (status >= 500) {
      return '서버에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
    }

    return '로그인에 실패했습니다. 다시 시도해주세요.';
  }

  if (error instanceof Error) {
    console.error('[LOGIN ERROR MESSAGE]', error.message);
  }

  return '로그인 중 오류가 발생했습니다. 다시 시도해주세요.';
}

// =============================================================================
// Login Screen
// =============================================================================

export default function LoginScreen() {
  const router = useRouter();

  const { login } = useAuth();

  const { toast, showToast } = useToast();

  const passwordInputRef = useRef<TextInput>(null);

  const loggingInRef = useRef(false);

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');

  // ===========================================================================
  // Login Handler
  // ===========================================================================

  const handleLogin = async () => {
    if (loggingInRef.current) {
      return;
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      const message =
        '이메일과 비밀번호를 입력해주세요.';

      setErrorMessage(message);
      showToast(message);

      return;
    }

    loggingInRef.current = true;

    setLoading(true);
    setErrorMessage('');

    const startedAt = Date.now();

    try {
      if (__DEV__) {
        console.log('[LOGIN] 로그인 시작');
      }

      // AuthContext의 로그인 처리
      await login({
        email: trimmedEmail,
        password,
      });

      if (__DEV__) {
        console.log('[LOGIN] 로그인 완료', {
          elapsedMs: Date.now() - startedAt,
        });
      }

      // 로그인 성공 후 여행 목록으로 이동
      router.replace('/global/trips');
    } catch (error) {
      const message =
        getLoginErrorMessage(error);

      console.error('[LOGIN FAILED]', {
        elapsedMs: Date.now() - startedAt,
        error,
      });

      setErrorMessage(message);

      showToast(message);
    } finally {
      loggingInRef.current = false;

      setLoading(false);

      if (__DEV__) {
        console.log('[LOGIN] 로그인 처리 종료', {
          elapsedMs: Date.now() - startedAt,
        });
      }
    }
  };

  // ===========================================================================
  // Render
  // ===========================================================================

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
          {/* ============================================================= */}
          {/* Header */}
          {/* ============================================================= */}

          <View className="flex-row items-start justify-between">
            <Text className="font-nanum text-[30px] text-text">
              로그인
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

          {/* ============================================================= */}
          {/* Login Inputs */}
          {/* ============================================================= */}

          <View className="mt-9 w-full gap-5">
            <LabeledInput
              label="이메일"
              placeholder="이메일을 입력해주세요"
              value={email}
              onChangeText={(value) => {
                setEmail(value);

                if (errorMessage) {
                  setErrorMessage('');
                }
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => {
                passwordInputRef.current?.focus();
              }}
            />

            <LabeledInput
              label="비밀번호"
              inputRef={passwordInputRef}
              secureTextEntry
              placeholder="비밀번호를 입력해주세요"
              value={password}
              onChangeText={(value) => {
                setPassword(value);

                if (errorMessage) {
                  setErrorMessage('');
                }
              }}
              returnKeyType="go"
              onSubmitEditing={() => {
                void handleLogin();
              }}
            />
          </View>

          {/* ============================================================= */}
          {/* Error Message */}
          {/* ============================================================= */}

          {errorMessage ? (
            <View
              className="mt-4 rounded-lg bg-red-50 px-4 py-3"
              accessibilityRole="alert"
            >
              <Text className="font-pretendard text-[13px] leading-5 text-red-600">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* ============================================================= */}
          {/* Login Button */}
          {/* ============================================================= */}

          <View className="mt-8 w-full">
            <AuthButton
              label={
                loading
                  ? '로그인 중...'
                  : '로그인'
              }
              variant="filled"
              style={{
                width: '100%',
                height: 44,
                borderRadius: 8,
              }}
              onPress={handleLogin}
              disabled={loading}
            />
          </View>

          {/* ============================================================= */}
          {/* Signup Link */}
          {/* ============================================================= */}

          <View className="mt-7 flex-row flex-wrap items-center justify-center gap-1.5">
            <Text className="font-pretendard-extralight text-[13px] text-text">
              계정이 없으신가요?
            </Text>

            <Pressable
              onPress={() => router.replace('/auth/signup')}
            >
              <Text className="font-pretendard text-[13px] text-text underline">
                회원가입
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* =============================================================== */}
      {/* Toast */}
      {/* =============================================================== */}

      {toast ? (
        <Toast
          key={toast.key}
          message={toast.message}
        />
      ) : null}
    </View>
  );
}