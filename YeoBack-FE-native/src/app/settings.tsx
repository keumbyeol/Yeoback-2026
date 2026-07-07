import { Pressable, Text, TextInput, View } from 'react-native';

import { AvatarPicker } from '@/components/common/AvatarPicker';
import { Header } from '@/components/common/Header';
import { ScreenCanvas } from '@/components/common/ScreenCanvas';
import { Sidebar } from '@/components/common/Sidebar';
import { LabeledInput } from '@/components/settings/LabeledInput';
import { SettingsCard } from '@/components/settings/SettingsCard';
import { Colors, FontFamily } from '@/constants/theme';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

// Pale blue used by the (disabled-looking) action buttons on this screen —
// distinct from the navy Colors.primary tokens, sampled from the screenshot.
const PALE_BLUE = '#ACCEFE';

export default function SettingsScreen() {
  return (
    <ScreenCanvas width={1655} height={1050}>
      <Header frameWidth={1655} />
      {/* Settings isn't a direct sidebar item — no activeRoute highlight */}
      <Sidebar />

      <View style={abs(313, 96, 1343, 954)}>
        <Text style={[abs(165, 98, 200, 40), styles.title]}>설정</Text>
        <Text style={[abs(165, 146, 400, 24), styles.subtitle]}>내 계정과 여행 설정을 관리하세요</Text>

        <SettingsCard left={165} top={203} width={1086} height={239} title="프로필 설정" subtitle="내 정보를 관리하고 프로필을 수정하세요">
          <AvatarPicker size={84} style={{ position: 'absolute', left: 58, top: 114 }} />

          <LabeledInput label="이름" left={200} top={92} width={175} />
          <LabeledInput label="비밀번호" left={403} top={92} width={173} />
          <LabeledInput label="이메일" left={604} top={92} width={207} />
          <LabeledInput label="소개" left={840} top={92} width={206} />

          <Pressable style={[abs(928, 185, 118, 32), styles.saveButton]}>
            <Text style={styles.saveButtonText}>저장하기</Text>
          </Pressable>
        </SettingsCard>

        <SettingsCard left={165} top={465} width={1086} height={243} title="태그 관리" subtitle="여행 태그를 추가하고 편집 하세요">
          <Text style={[abs(58, 100, 100, 18), styles.tagLabel]}>태그 추가</Text>
          <TextInput style={[abs(58, 125, 263, 34), styles.tagInput]} />
          <Pressable style={[abs(329, 125, 83, 34), styles.addButton]}>
            <Text style={styles.addButtonText}>추가</Text>
          </Pressable>
        </SettingsCard>
      </View>
    </ScreenCanvas>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.logo,
    fontSize: 28,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 18,
    color: Colors.textBody,
  },
  saveButton: {
    backgroundColor: PALE_BLUE,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  saveButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
  tagLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.textBody,
  },
  tagInput: {
    borderWidth: 1,
    borderColor: 'rgba(0, 31, 97, 0.25)',
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 10,
  },
  addButton: {
    backgroundColor: PALE_BLUE,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  addButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
};
