
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DatePickerField } from '@/common/components/form/DatePickerField';

import {
  CalendarIcon,
  ChevronDownIcon,
} from '@/common/components/icon/SharedIcons';

import { WalletIcon } from '@/features/planner/tool/components/icons';
import { EditPlanIcon } from '@/features/planner/creation/components/modalIcons';

import { Colors } from '@/constants/theme';
import { createPlanner } from '@/api/planner';

import {
  setActivePlannerIdImmediate,
} from '@/features/planner/hooks/useActivePlanner';

type SelfPlanModalProps = {
  onClose: () => void;
  onCompleted: () => void;
};

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const shortFormat = (date: Date) =>
  `${String(date.getFullYear()).slice(2)}.${String(
    date.getMonth() + 1,
  ).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;

const formatWon = (value: number) =>
  `₩ ${value.toLocaleString('ko-KR')}`;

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

export default function SelfPlanModal({
  onClose,
  onCompleted,
}: SelfPlanModalProps) {
  const { width, height } = useWindowDimensions();

  const modalWidth = Math.min(
    440,
    Math.max(280, width - 32),
  );

  const modalHeight = Math.min(
    460,
    Math.max(320, height - 32),
  );

  const compact = modalWidth < 370;

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [budget, setBudget] = useState<number | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    if (submitting) {
      return;
    }

    onClose();
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    if (!title.trim()) {
      setError('일정 제목을 입력해 주세요');
      return;
    }

    if (!startDate || !endDate) {
      setError('여행 기간을 선택해 주세요');
      return;
    }

    if (endDate.getTime() < startDate.getTime()) {
      setError('종료일은 시작일보다 빠를 수 없어요');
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

      onCompleted();
    } catch (requestError) {
      console.error('여행 일정 생성 실패:', requestError);

      setError(
        '일정을 만들지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View
      className="overflow-visible rounded-2xl border border-[#DCE5F0] bg-white"
      style={{
        width: modalWidth,
        height: modalHeight,
        maxWidth: '100%',
        boxShadow: '0px 8px 28px rgba(20, 45, 80, 0.12)',
        elevation: 8,
      }}
    >
      <View className="min-h-0 flex-1 px-5 pb-5 pt-5">
        {/* 제목 영역 */}
        <View className="flex-row items-start gap-3">
          <View className="mt-0.5 h-6 w-6 items-center justify-center">
            <EditPlanIcon size={20} />
          </View>

          <View className="min-w-0 flex-1">
            <Text
              className="font-pretendard-semibold text-[18px]"
              style={{ color: Colors.primary }}
            >
              일정 직접 계획
            </Text>

            <Text
              className="mt-2 font-pretendard text-[12px]"
              style={{ color: Colors.primaryMuted }}
            >
              여행의 기본적인 정보를 입력해 주세요
            </Text>
          </View>

          <Pressable
            onPress={handleClose}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="닫기"
            hitSlop={10}
            className="h-8 w-8 items-center justify-center rounded-full active:bg-[#EEF2F7]"
          >
            <Ionicons
              name="close"
              size={23}
              color={Colors.primary}
            />
          </Pressable>
        </View>

        {/* 입력 영역 */}
        <ScrollView
          className="mt-6 min-h-0 flex-1"
          contentContainerStyle={{
            paddingBottom: 12,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* 일정 제목 */}
          <View className="gap-3 py-3">
            <Text
              className="font-pretendard-medium text-[14px]"
              style={{ color: Colors.primary }}
            >
              일정 제목
            </Text>

            <TextInput
              value={title}
              onChangeText={(value) => {
                setTitle(value);
                setError('');
              }}
              placeholder="예: 부산 여행"
              placeholderTextColor={Colors.primaryMuted}
              editable={!submitting}
              maxLength={100}
              className="h-10 w-full rounded-lg border border-[#D6E0ED] bg-white px-3 font-pretendard text-[14px]"
              style={{ color: Colors.primary }}
            />
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 여행 기간 */}
          <View className="gap-3 py-3">
            <View className="flex-row items-center gap-2">
              <CalendarIcon size={16} />

              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                여행 기간
              </Text>
            </View>

            <View
              className={
                compact
                  ? 'flex-wrap items-center gap-3'
                  : 'flex-row items-center gap-3'
              }
            >
              <View className="min-w-[110px] flex-1">
                <DatePickerField
                  value={startDate}
                  onChange={(date) => {
                    setStartDate(date);
                    setError('');
                  }}
                  formatLabel={shortFormat}
                  textStyle={{
                    fontSize: 13,
                    color: Colors.primary,
                  }}
                  placeholder="시작일"
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 38,
                  }}
                />
              </View>

              <Text
                className="font-pretendard text-[14px]"
                style={{ color: Colors.primary }}
              >
                ~
              </Text>

              <View className="min-w-[110px] flex-1">
                <DatePickerField
                  value={endDate}
                  onChange={(date) => {
                    setEndDate(date);
                    setError('');
                  }}
                  formatLabel={shortFormat}
                  textStyle={{
                    fontSize: 13,
                    color: Colors.primary,
                  }}
                  placeholder="종료일"
                  align="right"
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 38,
                  }}
                />
              </View>
            </View>
          </View>

          <View className="my-2 h-px w-full bg-[#DCE5F0]" />

          {/* 총 여행 예산 */}
          <View className="gap-3 py-3">
            <View className="flex-row items-center gap-2">
              <WalletIcon size={16} />

              <Text
                className="font-pretendard-medium text-[14px]"
                style={{ color: Colors.primary }}
              >
                총 여행 예산
              </Text>
            </View>

            <View className="relative z-20">
              <Pressable
                onPress={() =>
                  setBudgetOpen((current) => !current)
                }
                disabled={submitting}
                accessibilityRole="button"
                accessibilityLabel="총 여행 예산 선택"
                className="h-10 w-full flex-row items-center justify-between rounded-lg border border-[#D6E0ED] bg-white px-3"
              >
                <Text
                  className="font-pretendard text-[14px]"
                  style={{
                    color:
                      budget !== null
                        ? Colors.primary
                        : Colors.primaryMuted,
                  }}
                >
                  {budget !== null
                    ? formatWon(budget)
                    : '예산 선택'}
                </Text>

                <ChevronDownIcon size={12} />
              </Pressable>

              {budgetOpen && (
                <View
                  className="absolute left-0 right-0 top-[44px] z-50 overflow-hidden rounded-lg border border-[#D6E0ED] bg-white py-1"
                  style={{
                    boxShadow:
                      '0px 6px 18px rgba(0, 31, 97, 0.15)',
                    elevation: 8,
                  }}
                >
                  {BUDGET_OPTIONS.map((option) => {
                    const selected =
                      budget === option.value;

                    return (
                      <Pressable
                        key={option.label}
                        onPress={() => {
                          setBudget(option.value);
                          setBudgetOpen(false);
                        }}
                        className={`min-h-[36px] justify-center px-3 ${
                          selected
                            ? 'bg-[#EAF2FF]'
                            : 'bg-white'
                        }`}
                      >
                        <Text
                          className={
                            selected
                              ? 'font-pretendard-semibold text-[13px]'
                              : 'font-pretendard text-[13px]'
                          }
                          style={{
                            color: Colors.primary,
                          }}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        {/* 오류 메시지 */}
        {Boolean(error) && (
          <Text className="mb-3 mt-1 text-center font-pretendard text-[12px] text-[#E53935]">
            {error}
          </Text>
        )}

        {/* 일정 생성 버튼 */}
        <Pressable
          onPress={() => {
            void handleSubmit();
          }}
          disabled={submitting}
          className={`mt-3 h-[42px] w-full flex-row items-center justify-center gap-2 rounded-lg bg-[#173C76] ${
            submitting
              ? 'opacity-60'
              : 'active:opacity-80'
          }`}
        >
          {submitting && (
            <ActivityIndicator
              size="small"
              color={Colors.white}
            />
          )}

          <Text className="font-pretendard-semibold text-[14px] text-white">
            {submitting
              ? '만드는 중...'
              : '일정 만들기'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
