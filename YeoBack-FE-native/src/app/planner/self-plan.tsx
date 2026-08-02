import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { CalendarIcon, ChevronDownIcon } from '@/components/common/SharedIcons';
import { WalletIcon } from '@/components/planner/icons';
import { EditPlanIcon } from '@/components/planner/modalIcons';
import { Colors, FontFamily } from '@/constants/theme';
import { createPlanner } from '@/lib/api/planner';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export default function SelfPlanScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('일정 제목을 입력해 주세요');
      return;
    }
    if (!DATE_RE.test(startDate) || !DATE_RE.test(endDate)) {
      setError('여행 기간을 YYYY-MM-DD 형식으로 입력해 주세요');
      return;
    }
    setError('');

    try {
      setSubmitting(true);
      await createPlanner({ title: title.trim(), startDate, endDate, shared: false });
      router.replace('/trip-list');
    } catch (e) {
      setError('일정을 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalCard width={342} height={320} onRequestClose={() => router.back()}>
      <View style={abs(20, 18, 20, 20)}>
        <EditPlanIcon size={20} />
      </View>
      <Text style={[abs(50, 16, 260, 24), styles.title]}>일정 직접 계획</Text>
      <Text style={[abs(20, 50, 302, 20), styles.subtitle]}>여행의 기본적인 정보를 입력해 주세요</Text>

      <Text style={[abs(20, 100, 80, 20), styles.rowLabel]}>일정 제목</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="예: 도쿄 여행"
        placeholderTextColor={Colors.primaryMuted}
        style={[abs(110, 99, 212, 22), styles.rowInput]}
      />
      <View style={[abs(20, 130, 302, 1), styles.divider]} />

      <View style={abs(20, 151, 16, 16)}>
        <CalendarIcon size={16} />
      </View>
      <Text style={[abs(46, 148, 90, 20), styles.rowLabel]}>여행 기간</Text>
      <TextInput
        value={startDate}
        onChangeText={setStartDate}
        placeholder="2026-08-10"
        placeholderTextColor={Colors.primaryMuted}
        style={[abs(140, 147, 85, 22), styles.rowInput]}
      />
      <Text style={[abs(228, 147, 12, 22), styles.rowLabel]}>~</Text>
      <TextInput
        value={endDate}
        onChangeText={setEndDate}
        placeholder="2026-08-15"
        placeholderTextColor={Colors.primaryMuted}
        style={[abs(240, 147, 85, 22), styles.rowInput]}
      />
      <View style={[abs(20, 180, 302, 1), styles.divider]} />

      <View style={abs(20, 204, 16, 16)}>
        <WalletIcon size={16} />
      </View>
      <View style={[abs(46, 201, 140, 20), { flexDirection: 'row', alignItems: 'center', gap: 2 }]}>
        <Text style={styles.rowLabel}>₩</Text>
        <ChevronDownIcon size={10} />
        <Text style={[styles.rowLabel, { marginLeft: 6 }]}>총 여행 예산</Text>
      </View>
      <TextInput
        value={budget}
        onChangeText={setBudget}
        placeholder="0"
        placeholderTextColor={Colors.primaryMuted}
        keyboardType="numeric"
        style={[abs(190, 200, 132, 22), styles.rowInput]}
      />
      <View style={[abs(20, 232, 302, 1), styles.divider]} />

      <Pressable
        style={[abs(20, 246, 302, 34), styles.submitButton, submitting && { opacity: 0.6 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitButtonText}>{submitting ? '만드는 중...' : '일정 만들기'}</Text>
      </Pressable>
      {error ? <Text style={[abs(20, 286, 302, 16), styles.errorText]}>{error}</Text> : null}
    </ModalCard>
  );
}

const styles = {
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.light,
    fontSize: 12,
    color: Colors.primaryMuted,
  },
  rowLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  rowInput: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
    padding: 0,
    outlineStyle: 'none' as any,
  },
  divider: {
    backgroundColor: Colors.primaryMuted,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  submitButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#e53935',
  },
};
