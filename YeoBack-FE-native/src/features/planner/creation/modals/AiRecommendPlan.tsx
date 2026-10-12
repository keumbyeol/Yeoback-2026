
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { getAiRegions } from '@/api/aiPlan';
import { AiRecommendModal } from '@/features/planner/creation/modals/AiRecommendLayout';
import { OptionButton } from '@/features/planner/tool/components/OptionButton';
import { Colors } from '@/constants/theme';
import { useAiRecommendDraft } from '@/features/planner/creation/hooks/aiRecommendDraft';

type Step = 1 | 2 | 3 | 4 | 5 | 6;

type Props = {
  onClose: () => void;
  onBackToMenu: () => void;
  onGenerate: () => void;
};

const DURATION_ROWS = [
  ['당일 치기', '1박 2일'],
  ['2박 3일', '3박 4일'],
  ['4박 5일', '5박 6일'],
  ['일주 이상', '이주 이상'],
];

const COMPANION_ROWS = [
  [{ label: '혼자' }, { label: '친구' }],
  [{ label: '가족' }, { label: '부모님과' }],
  [
    { label: '아이와', sublabel: '(초등생 이하)' },
    { label: '연인' },
  ],
  [{ label: '동료/선후배' }, { label: '반려 동물' }],
];

const THEME_ROWS = [
  ['자연', '맛집'],
  ['쇼핑', '역사/문화'],
  ['액티비티', '힐링'],
  ['야경', '카페'],
];

const INTENSITY_ITEMS = [
  { label: '휴식', sublabel: '숙소, 휴양 중심' },
  { label: '산책', sublabel: '카페, 동네 중심' },
  {
    label: '보통',
    sublabel: '관광과 힐링의 조화',
    badge: 'Best!!',
  },
  { label: '관광', sublabel: '주요 명소 위주' },
  { label: '정복', sublabel: '아침부터 밤까지 알차게' },
];

const BUDGET_TICKS = [
  500000,
  1500000,
  2500000,
  5000000,
];

const formatWon = (value: number) =>
  `₩ ${value.toLocaleString('ko-KR')}`;

export default function AiRecommendPlanModal({
  onClose,
  onBackToMenu,
  onGenerate,
}: Props) {
  const [draft, setDraft, draftReady] =
    useAiRecommendDraft();

  const [step, setStep] = useState<Step>(1);
  const [regions, setRegions] = useState<string[]>([]);
  const [regionLoading, setRegionLoading] = useState(true);
  const [regionError, setRegionError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setRegionLoading(true);
        setRegionError('');

        const result = await getAiRegions();

        if (!cancelled) {
          setRegions(result);
        }
      } catch (error) {
        console.error(
          'AI 지역 목록 조회 실패:',
          error,
        );

        if (!cancelled) {
          setRegionError(
            '여행 가능 지역을 불러오지 못했습니다.',
          );
        }
      } finally {
        if (!cancelled) {
          setRegionLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const goNext = () => {
    if (step < 6) {
      setStep(
        (current) => (current + 1) as Step,
      );
    }
  };

  const goBack = () => {
    if (step > 1) {
      setStep(
        (current) => (current - 1) as Step,
      );
      return;
    }

    onBackToMenu();
  };

  const canGoNext = useMemo(() => {
    switch (step) {
      case 1:
        return Boolean(draft.place);
      case 2:
        return Boolean(draft.duration);
      case 3:
        return Boolean(draft.companions);
      case 4:
        return draft.themes.length > 0;
      case 5:
        return Boolean(draft.travelIntensity);
      case 6:
        return true;
    }
  }, [
    step,
    draft.place,
    draft.duration,
    draft.companions,
    draft.themes,
    draft.travelIntensity,
  ]);

  const toggleTheme = (theme: string) => {
    setDraft((current) => ({
      ...current,
      themes: current.themes.includes(theme)
        ? current.themes.filter(
            (item) => item !== theme,
          )
        : [...current.themes, theme],
    }));
  };

  const renderOptions = (
    items: {
      label: string;
      sublabel?: string;
      selected: boolean;
      onPress: () => void;
    }[],
  ) => (
    <View className="w-full flex-row flex-wrap justify-between gap-y-[14px]">
      {items.map((item) => (
        <View
          key={item.label}
          className="w-[48%] min-w-0"
        >
          <OptionButton
            label={item.label}
            sublabel={item.sublabel}
            selected={item.selected}
            onPress={item.onPress}
            style={{
              position: 'relative',
              left: undefined,
              top: undefined,
              width: '100%',
              height: 38,
            }}
          />
        </View>
      ))}
    </View>
  );

  const renderCurrentStep = () => {
    switch (step) {
      case 1:
        if (regionLoading) {
          return (
            <Text
              className="py-12 text-center font-pretendard text-[13px]"
              style={{ color: Colors.textBody }}
            >
              여행 가능 지역을 불러오는 중...
            </Text>
          );
        }

        if (regionError) {
          return (
            <Text
              className="py-12 text-center font-pretendard text-[13px]"
              style={{ color: Colors.primary }}
            >
              {regionError}
            </Text>
          );
        }

        return (
          <View className="w-full gap-4">
            <Text
              className="font-pretendard-semibold text-[13px]"
              style={{ color: Colors.primary }}
            >
              여행 지역을 선택해 주세요
            </Text>

            {renderOptions(
              regions.map((item) => ({
                label: item,
                selected: draft.place === item,
                onPress: () =>
                  setDraft((current) => ({
                    ...current,
                    place: item,
                  })),
              })),
            )}
          </View>
        );

      case 2:
        return renderOptions(
          DURATION_ROWS.flat().map((item) => ({
            label: item,
            selected: draft.duration === item,
            onPress: () =>
              setDraft((current) => ({
                ...current,
                duration: item,
              })),
          })),
        );

      case 3:
        return renderOptions(
          COMPANION_ROWS.flat().map((item) => ({
            label: item.label,
            sublabel:
              'sublabel' in item
                ? item.sublabel
                : undefined,
            selected:
              draft.companions === item.label,
            onPress: () =>
              setDraft((current) => ({
                ...current,
                companions: item.label,
              })),
          })),
        );

      case 4:
        return renderOptions(
          THEME_ROWS.flat().map((item) => ({
            label: item,
            selected: draft.themes.includes(item),
            onPress: () => toggleTheme(item),
          })),
        );

      case 5:
        return (
          <View className="w-full items-center gap-3">
            {INTENSITY_ITEMS.map((item) => (
              <View
                key={item.label}
                className="w-full max-w-[463px]"
              >
                {'badge' in item &&
                  item.badge && (
                    <Text
                      className="mb-1 font-pretendard-bold text-[12px]"
                      style={{
                        color: Colors.primary,
                      }}
                    >
                      {item.badge}
                    </Text>
                  )}

                <OptionButton
                  label={item.label}
                  sublabel={item.sublabel}
                  selected={
                    draft.travelIntensity ===
                    item.label
                  }
                  onPress={() =>
                    setDraft((current) => ({
                      ...current,
                      travelIntensity:
                        item.label,
                    }))
                  }
                  style={{
                    position: 'relative',
                    left: undefined,
                    top: undefined,
                    width: '100%',
                    height: 34,
                  }}
                />
              </View>
            ))}
          </View>
        );

      case 6: {
        const noPreference =
          draft.budget === null;

        const selectedAmount =
          draft.budget !== null
            ? Number(draft.budget)
            : BUDGET_TICKS[1];

        const nearestTick =
          BUDGET_TICKS.reduce(
            (closest, amount) =>
              Math.abs(
                amount - selectedAmount,
              ) <
              Math.abs(
                closest - selectedAmount,
              )
                ? amount
                : closest,
          );

        return (
          <View className="w-full gap-7 px-1 py-4">
            {!noPreference && (
              <Text
                className="text-center font-pretendard-semibold text-[13px]"
                style={{
                  color: Colors.primary,
                }}
              >
                {formatWon(nearestTick)}
              </Text>
            )}

            <View className="relative flex-row items-center justify-between">
              <View
                className="absolute left-0 right-0 h-[2px]"
                style={{
                  backgroundColor:
                    Colors.primaryShadow,
                }}
              />

              {BUDGET_TICKS.map((amount) => {
                const selected =
                  !noPreference &&
                  amount === nearestTick;

                return (
                  <Pressable
                    key={amount}
                    hitSlop={12}
                    onPress={() =>
                      setDraft((current) => ({
                        ...current,
                        budget: String(amount),
                      }))
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`${formatWon(amount)} 선택`}
                    className="h-[18px] w-[18px] items-center justify-center rounded-full"
                  >
                    <View
                      className="rounded-full"
                      style={{
                        width: selected
                          ? 18
                          : 8,
                        height: selected
                          ? 18
                          : 8,
                        backgroundColor:
                          selected
                            ? Colors.white
                            : Colors.primary,
                        borderWidth:
                          selected ? 3 : 0,
                        borderColor:
                          Colors.primary,
                      }}
                    />
                  </Pressable>
                );
              })}
            </View>

            <View className="flex-row justify-between gap-1">
              {BUDGET_TICKS.map((amount) => (
                <Text
                  key={amount}
                  className="flex-1 text-center font-pretendard text-[11px]"
                  style={{
                    color: Colors.primary,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {formatWon(amount)}
                </Text>
              ))}
            </View>

            <Pressable
              onPress={() =>
                setDraft((current) => ({
                  ...current,
                  budget:
                    current.budget === null
                      ? String(BUDGET_TICKS[1])
                      : null,
                }))
              }
              className="flex-row items-center justify-end gap-1.5"
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: noPreference,
              }}
            >
              <View
                className="h-[14px] w-[14px] rounded-[3px] border"
                style={{
                  borderColor:
                    Colors.primary,
                  backgroundColor:
                    noPreference
                      ? Colors.primary
                      : Colors.white,
                }}
              />

              <Text
                className="font-pretendard text-[12px]"
                style={{
                  color: Colors.primary,
                }}
              >
                상관 없음
              </Text>
            </Pressable>
          </View>
        );
      }
    }
  };

  if (!draftReady) {
    return (
      <AiRecommendModal
        footer={{ type: 'none' }}
        onClose={onClose}
      >
        <Text
          className="py-12 text-center font-pretendard text-[13px]"
          style={{ color: Colors.textBody }}
        >
          AI 추천 정보를 준비하는 중...
        </Text>
      </AiRecommendModal>
    );
  }

  const footer =
    step === 6
      ? {
          type: 'button' as const,
          label: '일정 생성하기',
          onPress: onGenerate,
        }
      : {
          type: 'chevron' as const,
          onPress: goNext,
          disabled: !canGoNext,
        };

  return (
    <AiRecommendModal
      currentStep={step}
      onBack={goBack}
      onClose={onClose}
      footer={footer}
    >
      {renderCurrentStep()}
    </AiRecommendModal>
  );
}
