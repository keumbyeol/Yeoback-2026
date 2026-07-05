import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { AuthButton } from '@/components/common/AuthButton';
import { ModalCard } from '@/components/common/ModalCard';
import { LabeledInput } from '@/components/settings/LabeledInput';
import { Colors, FontFamily } from '@/constants/theme';

export default function SignupScreen() {
  const router = useRouter();

  return (
    <ModalCard width={360} height={480} onRequestClose={() => router.back()}>
      <Pressable onPress={() => router.back()} style={{ position: 'absolute', left: 324, top: 20, width: 20, height: 20 }}>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 18, color: Colors.primaryMuted }}>×</Text>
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

      <LabeledInput label="이름" left={32} top={92} width={296} placeholder="이름을 입력해주세요" />
      <LabeledInput label="아이디" left={32} top={162} width={296} placeholder="아이디를 입력해주세요" />
      <LabeledInput label="비밀번호" left={32} top={232} width={296} secureTextEntry placeholder="비밀번호를 입력해주세요" />
      <LabeledInput label="비밀번호 확인" left={32} top={302} width={296} secureTextEntry placeholder="비밀번호를 다시 입력해주세요" />

      <AuthButton
        label="회원가입"
        variant="filled"
        style={{ position: 'absolute', left: 32, top: 376, width: 296, height: 40, borderRadius: 8 }}
        onPress={() => router.push('/main')}
      />

      <View style={{ position: 'absolute', left: 32, top: 436, width: 296, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        <Text style={{ fontFamily: FontFamily.extraLight, fontSize: 13, color: Colors.textBody }}>이미 계정이 있으신가요?</Text>
        <Pressable onPress={() => router.replace('/login')}>
          <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: Colors.primary, textDecorationLine: 'underline' }}>
            로그인
          </Text>
        </Pressable>
      </View>
    </ModalCard>
  );
}
