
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
import { useAuth } from '@/lib/auth/AuthContext';
import { getMyPage } from '@/api/auth';

export default function LoginScreen() {
  const router = useRouter();

  const { token: tokenParam } =
    useLocalSearchParams<{ token?: string | string[] }>();

  const token =
    typeof tokenParam === 'string'
      ? tokenParam.trim()
      : Array.isArray(tokenParam)
        ? tokenParam[0]?.trim() ?? ''
        : '';

  const { login } = useAuth();
  const { toast, showToast } = useToast();

  const passwordInputRef = useRef<TextInput>(null);
  const loggingInRef = useRef(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loggingInRef.current) {
      return;
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      showToast('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    try {
      loggingInRef.current = true;
      setLoading(true);

      await login({
        email: trimmedEmail,
        password,
      });

      // 로그인 성공 후 사용자 권한 확인
      const currentUser = await getMyPage();

      if (currentUser.role === 'ADMIN') {
        router.replace('/admin');
        return;
      }

      // 이메일 초대 링크를 통해 로그인한 경우
      // 초대 토큰을 유지한 채 초대 페이지로 복귀
      if (token) {
        router.replace({
          pathname: '/invite/accept',
          params: { token },
        });
        return;
      }

      // 일반 로그인
      router.replace('/global/trips');
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? (
            error.response?.data as
              | { message?: string }
              | undefined
          )?.message ?? '로그인에 실패했습니다.'
        : '로그인에 실패했습니다.';

      showToast(message);
    } finally {
      loggingInRef.current = false;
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

          {token ? (
            <Text className="mt-5 font-pretendard text-[13px] text-text-muted">
              여행 초대를 수락하려면 초대받은 이메일로
              로그인해주세요.
            </Text>
          ) : null}

          <View className="mt-9 w-full gap-5">
            <LabeledInput
              label="이메일"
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
              returnKeyType="go"
              onSubmitEditing={() => {
                void handleLogin();
              }}
            />
          </View>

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

          <View className="mt-7 flex-row flex-wrap items-center justify-center gap-1.5">
            <Text className="font-pretendard-extralight text-[13px] text-text">
              계정이 없으신가요?
            </Text>

            <Pressable
              onPress={() =>
                router.replace({
                  pathname: '/auth/signup',
                  params: token ? { token } : {},
                })
              }
            >
              <Text className="font-pretendard text-[13px] text-text underline">
                회원가입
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
