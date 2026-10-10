
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import axios from 'axios';

import { AuthButton } from '@/features/auth/components/AuthButton';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { Toast, useToast } from '@/common/components/feedback/Toast';
import { LabeledInput } from '@/features/global/account/components/LabeledInput';
import { Colors, FontFamily } from '@/constants/theme';
import { signup } from '@/api/auth';

export default function SignupScreen() {
  const router = useRouter();
  const { toast, showToast } = useToast();

  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !nickname) {
      showToast('모든 항목을 입력해주세요.');
      return;
    }

    if (password !== confirmPassword) {
      showToast('비밀번호가 일치하지 않습니다.');
      return;
    }

    try {
      setLoading(true);

      await signup({
        email,
        password,
        nickname,
      });

      router.replace('/auth/login');
    } catch (e) {
      const message = axios.isAxiosError(e)
        ? e.response?.data?.message ?? '회원가입에 실패했습니다.'
        : '회원가입에 실패했습니다.';

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalCard
      width={360}
      height={480}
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
        회원가입
      </Text>

      <LabeledInput
        label="이름"
        left={32}
        top={92}
        width={296}
        placeholder="이름을 입력해주세요"
        value={nickname}
        onChangeText={setNickname}
      />

      <LabeledInput
        label="이메일"
        left={32}
        top={162}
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
        top={232}
        width={296}
        secureTextEntry
        placeholder="비밀번호를 입력해주세요"
        value={password}
        onChangeText={setPassword}
      />

      <LabeledInput
        label="비밀번호 확인"
        left={32}
        top={302}
        width={296}
        secureTextEntry
        placeholder="비밀번호를 다시 입력해주세요"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <AuthButton
        label={loading ? '가입 중...' : '회원가입'}
        variant="filled"
        style={{
          position: 'absolute',
          left: 32,
          top: 376,
          width: 296,
          height: 40,
          borderRadius: 8,
        }}
        onPress={handleSignup}
        disabled={loading}
      />

      <View
        style={{
          position: 'absolute',
          left: 32,
          top: 436,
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
          이미 계정이 있으신가요?
        </Text>

        <Pressable
          onPress={() => router.replace('/auth/login')}
        >
          <Text
            style={{
              fontFamily: FontFamily.regular,
              fontSize: 13,
              color: Colors.primary,
              textDecorationLine: 'underline',
            }}
          >
            로그인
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
