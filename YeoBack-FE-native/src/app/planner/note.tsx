import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { Toast, useToast } from '@/components/common/Toast';
import { NoteToolbar } from '@/components/planner/NoteToolbar';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { PlannerViewToggle } from '@/components/planner/PlannerViewToggle';
import { ArrowCircleIcon } from '@/components/planner/icons';
import { Colors, FontFamily } from '@/constants/theme';
import { usePersistedState } from '@/hooks/usePersistedState';

const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function NoteScreen() {
  // 실제 저장 API가 생기기 전까지는 브라우저 로컬에 저장 — 새로고침/다른 페이지 이동해도 유지됨
  const [noteText, setNoteText] = usePersistedState('planner-note-도쿄여행', '');
  const { toast, showToast } = useToast();

  return (
    <AppShell activeRoute="/planner/note" contentWidth={1343} contentHeight={1027}>
      <PlannerTripHeader left={0} top={0} title="도쿄 여행" dateRange="2026.07.11 - 2026.07.15" />

      <Pressable style={c(163, 199, 32, 32)}>
        <ArrowCircleIcon size={32} />
      </Pressable>

      <NoteToolbar left={0} top={0} charCount={noteText.length} />
      <Pressable style={[c(1258, 199, 80, 32), styles.saveButton]} onPress={() => showToast('저장되었습니다')}>
        <Text style={styles.saveButtonText}>저장</Text>
      </Pressable>
      <View style={[c(163, 236, 1095, 1), { backgroundColor: Colors.primaryMuted }]} />

      <PlannerViewToggle left={0} top={0} localTop={271} />

      <TextInput
        value={noteText}
        onChangeText={setNoteText}
        placeholder="자유롭게 여행을 계획하세요"
        placeholderTextColor={Colors.primaryMuted}
        multiline
        style={[c(163, 320, 1095, 500), styles.noteInput]}
      />

      <Text style={[c(900, 885, 350, 24), styles.expenseText]}>예상 지출 금액 : ₩ 586,000</Text>
      <Text style={[c(1150, 908, 103, 20), styles.expenseText]}>¥ 1,000</Text>

      {toast ? <Toast key={toast.key} message={toast.message} /> : null}
    </AppShell>
  );
}

const styles = {
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  saveButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
  noteInput: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
    padding: 0,
    textAlignVertical: 'top' as const,
    outlineStyle: 'none' as any,
  },
  expenseText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
    textAlign: 'right' as const,
  },
};
