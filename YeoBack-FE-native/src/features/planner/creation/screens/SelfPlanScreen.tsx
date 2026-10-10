import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { DatePickerField } from '@/common/components/form/DatePickerField';
import { ModalCard } from '@/common/components/modal/ModalCard';
import {
  CalendarIcon,
  ChevronDownIcon,
} from '@/common/components/icon/SharedIcons';
import { WalletIcon } from '@/features/planner/tool/components/icons';
import { EditPlanIcon } from '@/features/planner/creation/components/modalIcons';
import { Colors, FontFamily } from '@/constants/theme';
import { createPlanner } from '@/api/planner';
import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';

/** Date -> "2026-08-10" (백엔드가 받는 형식) */
function toIsoDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');

  return `${y}-${m}-${day}`;
}

/**
 * "26.08.10"
 * 트리거 폭이 85px밖에 안 돼서 연도 4자리+요일까지 넣으면
 * 줄바꿈되던 문제로 연도를 2자리로 줄임
 */
const shortFormat = (d: Date) =>
  `${String(d.getFullYear()).slice(2)}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const formatWon = (v: number) =>
  `₩ ${v.toLocaleString('ko-KR')}`;

// 자유 입력 대신 달력처럼 눌러서 고르는 프리셋
// AI 추천 마법사 예산 단계와 같은 금액대 사용
const BUDGET_OPTIONS: {
  label: string;
  value: number | null;
}[] = [
  { label: '상관없음', value: null },
  { label: formatWon(500000), value: 500000 },
  { label: formatWon(1000000), value: 1000000 },
  { label: formatWon(1500000), value: 1500000 },
  { label: formatWon(2000000), value: 2000000 },
  { label: formatWon(3000000), value: 3000000 },
  { label: formatWon(5000000), value: 5000000 },
];

export default function SelfPlanScreen() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [budget, setBudget] = useState<number | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('일정 제목을 입력해 주세요');
      return;
    }

    if (!startDate || !endDate) {
      setError('여행 기간을 선택해 주세요');
      return;
    }

    setError('');

    try {
      setSubmitting(true);

      const planner = await createPlanner({
        title: title.trim(),
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        shared: false,
        totalBudget: budget ?? undefined,
      });

      await setActivePlannerIdImmediate(planner.plannerId);

      router.replace('/planner/schedule/timeline');
    } catch (e) {
      setError('일정을 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalCard
      width={342}
      height={320}
      onRequestClose={() => router.back()}
      allowOverflow
    >
      <View style={abs(20, 18, 20, 20)}>
        <EditPlanIcon size={20} />
      </View>

      <Text style={[abs(50, 16, 260, 24), styles.title]}>
        일정 직접 계획
      </Text>

      <Text style={[abs(20, 50, 302, 20), styles.subtitle]}>
        여행의 기본적인 정보를 입력해 주세요
      </Text>

      <Text style={[abs(20, 100, 80, 20), styles.rowLabel]}>
        일정 제목
      </Text>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="예: 부산 여행"
        placeholderTextColor={Colors.primaryMuted}
        style={[abs(110, 99, 212, 22), styles.rowInput]}
      />

      <View
        style={[abs(20, 130, 302, 1), styles.divider]}
      />

      <View style={abs(20, 151, 16, 16)}>
        <CalendarIcon size={16} />
      </View>

      <Text style={[abs(46, 148, 90, 20), styles.rowLabel]}>
        여행 기간
      </Text>

      <DatePickerField
        value={startDate}
        onChange={setStartDate}
        formatLabel={shortFormat}
        textStyle={styles.dateValue}
        placeholder="시작일"
        style={abs(140, 147, 85, 22)}
      />

      <Text style={[abs(228, 147, 12, 22), styles.rowLabel]}>
        ~
      </Text>

      <DatePickerField
        value={endDate}
        onChange={setEndDate}
        formatLabel={shortFormat}
        textStyle={styles.dateValue}
        placeholder="종료일"
        align="right"
        style={abs(240, 147, 85, 22)}
      />

      <View
        style={[abs(20, 180, 302, 1), styles.divider]}
      />

      <View style={abs(20, 204, 16, 16)}>
        <WalletIcon size={16} />
      </View>

      <View
        style={[
          abs(46, 201, 140, 20),
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 2,
          },
        ]}
      >
        <Text style={styles.rowLabel}>₩</Text>

        <ChevronDownIcon size={10} />

        <Text
          style={[
            styles.rowLabel,
            { marginLeft: 6 },
          ]}
        >
          총 여행 예산
        </Text>
      </View>

      <Pressable
        onPress={() => setBudgetOpen((v) => !v)}
        style={abs(190, 200, 132, 22)}
      >
        <Text
          style={
            budget != null
              ? styles.rowInput
              : styles.rowInputPlaceholder
          }
        >
          {budget != null
            ? formatWon(budget)
            : '예산 선택'}
        </Text>
      </Pressable>

      {budgetOpen && (
        <>
          <Pressable
            style={styles.budgetBackdrop}
            onPress={() => setBudgetOpen(false)}
          />

          <View
            style={[
              abs(190, 226, 152),
              styles.budgetPopover,
            ]}
          >
            {BUDGET_OPTIONS.map((opt) => (
              <Pressable
                key={opt.label}
                style={[
                  styles.budgetRow,
                  budget === opt.value &&
                    styles.budgetRowSelected,
                ]}
                onPress={() => {
                  setBudget(opt.value);
                  setBudgetOpen(false);
                }}
              >
                <Text
                  style={[
                    styles.budgetRowText,
                    budget === opt.value &&
                      styles.budgetRowTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <View
        style={[abs(20, 232, 302, 1), styles.divider]}
      />

      <Pressable
        style={[
          abs(20, 246, 302, 34),
          styles.submitButton,
          submitting && { opacity: 0.6 },
        ]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitButtonText}>
          {submitting ? '만드는 중...' : '일정 만들기'}
        </Text>
      </Pressable>

      {error ? (
        <Text
          style={[
            abs(20, 286, 302, 16),
            styles.errorText,
          ]}
        >
          {error}
        </Text>
      ) : null}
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

  dateValue: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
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

  rowInputPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },

  budgetBackdrop: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 899,
  },

  budgetPopover: {
    position: 'absolute' as const,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 6px 18px rgba(0, 31, 97, 0.18)',
    paddingVertical: 6,
    zIndex: 900,
  },

  budgetRow: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  budgetRowSelected: {
    backgroundColor: '#EAF2FF',
  },

  budgetRowText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primary,
  },

  budgetRowTextSelected: {
    fontFamily: FontFamily.semiBold,
  },
};