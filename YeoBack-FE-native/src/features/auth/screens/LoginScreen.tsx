
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import axios from 'axios';

import { AuthButton } from '@/features/auth/components/AuthButton';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { Toast, useToast } from '@/common/components/feedback/Toast';
import { LabeledInput } from '@/features/global/account/components/LabeledInput';
import { Colors, FontFamily } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast, showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      showToast('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    try {
      setLoading(true);

      await login({ email, password });

      router.replace('/global/trips');
    } catch (e) {
      const message = axios.isAxiosError(e)
        ? e.response?.data?.message ?? '로그인에 실패했습니다.'
        : '로그인에 실패했습니다.';

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalCard
      width={360}
      height={360}
      onRequestClose={() => router.back()}
    >
      <Pressable
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          left: 324,
          top: 20,
          width: 20,
          height: 20,
        }}
      >
        <Text
          style={{
            fontFamily: FontFamily.regular,
            fontSize: 18,
            color: Colors.primaryMuted,
          }}
        >
          ×
        </Text>
      </Pressable>

      <Text
        style={{
          position: 'absolute',
          left: 32,
          top: 32,
          fontFamily: FontFamily.logo,
          fontSize: 26,
          color: Colors.primary,
        }}
      >
        로그인
      </Text>

      <LabeledInput
        label="이메일"
        left={32}
        top={92}
        width={296}
        placeholder="이메일을 입력해주세요"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <LabeledInput
        label="비밀번호"
        left={32}
        top={162}
        width={296}
        secureTextEntry
        placeholder="비밀번호를 입력해주세요"
        value={password}
        onChangeText={setPassword}
      />

      <AuthButton
        label={loading ? '로그인 중...' : '로그인'}
        variant="filled"
        style={{
          position: 'absolute',
          left: 32,
          top: 236,
          width: 296,
          height: 40,
          borderRadius: 8,
        }}
        onPress={handleLogin}
        disabled={loading}
      />

      <View
        style={{
          position: 'absolute',
          left: 32,
          top: 296,
          width: 296,
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        <Text
          style={{
            fontFamily: FontFamily.extraLight,
            fontSize: 13,
            color: Colors.textBody,
          }}
        >
          계정이 없으신가요?
        </Text>

        <Pressable
          onPress={() => router.replace('/auth/signup')}
        >
          <Text
            style={{
              fontFamily: FontFamily.regular,
              fontSize: 13,
              color: Colors.primary,
              textDecorationLine: 'underline',
            }}
          >
            회원가입
          </Text>
        </Pressable>
      </View>

      {toast ? (
        <Toast
          key={toast.key}
          message={toast.message}
        />
      ) : null}
    </ModalCard>
  );
}
