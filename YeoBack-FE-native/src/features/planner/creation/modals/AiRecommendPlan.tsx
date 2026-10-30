import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Text,
  View,
} from 'react-native';

import {
  getAiRegions,
} from '@/api/aiPlan';

import {
  AiRecommendModal,
} from '@/features/planner/creation/modals/AiRecommendLayout';

import {
  OptionButton,
} from '@/features/planner/tool/components/OptionButton';

import {
  Colors,
} from '@/constants/theme';

import {
  useAiRecommendDraft,
} from '@/features/planner/creation/hooks/aiRecommendDraft';


// =========================================================
// Step
// =========================================================

type Step = 1 | 2 | 3;


// =========================================================
// Props
// =========================================================

type Props = {
  onClose: () => void;

  onBackToMenu: () => void;

  onGenerate: () => void;
};


// =========================================================
// Duration
// =========================================================

const DURATION_ROWS = [
  ['당일 치기', '1박 2일'],
  ['2박 3일', '3박 4일'],
  ['4박 5일', '5박 6일'],
  ['일주 이상', '이주 이상'],
];


// =========================================================
// Themes
// =========================================================

const THEME_ROWS = [
  ['자연', '맛집'],
  ['쇼핑', '역사/문화'],
  ['액티비티', '힐링'],
  ['야경', '카페'],
];


// =========================================================
// AI Recommend Plan Modal
// =========================================================

export default function AiRecommendPlanModal({
  onClose,
  onBackToMenu,
  onGenerate,
}: Props) {

  // -------------------------------------------------------
  // Draft
  // -------------------------------------------------------

  const [
    draft,
    setDraft,
    draftReady,
  ] = useAiRecommendDraft();


  // -------------------------------------------------------
  // State
  // -------------------------------------------------------

  const [step, setStep] =
    useState<Step>(1);

  const [regions, setRegions] =
    useState<string[]>([]);

  const [regionLoading, setRegionLoading] =
    useState(true);

  const [regionError, setRegionError] =
    useState('');


  // =======================================================
  // 여행 가능 지역 조회
  // =======================================================

  useEffect(() => {

    let cancelled = false;

    const load = async () => {

      try {

        setRegionLoading(true);
        setRegionError('');

        const result =
          await getAiRegions();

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


  // =======================================================
  // 다음 단계
  // =======================================================

  const goNext = () => {

    if (step < 3) {

      setStep(
        (current) =>
          (current + 1) as Step,
      );
    }
  };


  // =======================================================
  // 이전 단계
  // =======================================================

  const goBack = () => {

    if (step > 1) {

      setStep(
        (current) =>
          (current - 1) as Step,
      );

      return;
    }

    onBackToMenu();
  };


  // =======================================================
  // 다음 단계 진행 가능 여부
  // =======================================================

  const canGoNext = useMemo(() => {

    switch (step) {

      case 1:
        return Boolean(draft.place);

      case 2:
        return Boolean(draft.duration);

      case 3:
        return draft.themes.length > 0;

      default:
        return false;
    }

  }, [
    step,
    draft.place,
    draft.duration,
    draft.themes,
  ]);


  // =======================================================
  // 테마 선택 / 해제
  // =======================================================

  const toggleTheme = (
    theme: string,
  ) => {

    setDraft((current) => ({

      ...current,

      themes: current.themes.includes(theme)
        ? current.themes.filter(
            (item) => item !== theme,
          )
        : [
            ...current.themes,
            theme,
          ],

    }));
  };


  // =======================================================
  // 선택 버튼 렌더링
  // =======================================================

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


  // =======================================================
  // 단계별 화면
  // =======================================================

  const renderCurrentStep = () => {

    switch (step) {

      // ---------------------------------------------------
      // 1단계: 장소
      // ---------------------------------------------------

      case 1:

        if (regionLoading) {

          return (
            <Text
              className="py-12 text-center font-pretendard text-[13px]"
              style={{
                color: Colors.textBody,
              }}
            >
              여행 가능 지역을 불러오는 중...
            </Text>
          );
        }

        if (regionError) {

          return (
            <Text
              className="py-12 text-center font-pretendard text-[13px]"
              style={{
                color: Colors.primary,
              }}
            >
              {regionError}
            </Text>
          );
        }

        return (

          <View className="w-full gap-4">

            <Text
              className="font-pretendard-semibold text-[13px]"
              style={{
                color: Colors.primary,
              }}
            >
              여행 지역을 선택해 주세요
            </Text>


            {renderOptions(

              regions.map((item) => ({

                label: item,

                selected:
                  draft.place === item,

                onPress: () =>
                  setDraft((current) => ({
                    ...current,
                    place: item,
                  })),

              })),

            )}

          </View>
        );


      // ---------------------------------------------------
      // 2단계: 기간
      // ---------------------------------------------------

      case 2:

        return renderOptions(

          DURATION_ROWS.flat().map((item) => ({

            label: item,

            selected:
              draft.duration === item,

            onPress: () =>
              setDraft((current) => ({
                ...current,
                duration: item,
              })),

          })),

        );


      // ---------------------------------------------------
      // 3단계: 테마
      // ---------------------------------------------------

      case 3:

        return (

          <View className="w-full gap-4">

            <Text
              className="font-pretendard-semibold text-[13px]"
              style={{
                color: Colors.primary,
              }}
            >
              원하는 여행 테마를 선택해 주세요
            </Text>


            {renderOptions(

              THEME_ROWS.flat().map((item) => ({

                label: item,

                selected:
                  draft.themes.includes(item),

                onPress: () =>
                  toggleTheme(item),

              })),

            )}

          </View>
        );

    }
  };


  // =======================================================
  // Draft 로딩
  // =======================================================

  if (!draftReady) {

    return (

      <AiRecommendModal
        footer={{
          type: 'none',
        }}
        onClose={onClose}
        onBack={onBackToMenu}
      >

        <Text
          className="py-12 text-center font-pretendard text-[13px]"
          style={{
            color: Colors.textBody,
          }}
        >
          AI 추천 정보를 준비하는 중...
        </Text>

      </AiRecommendModal>
    );
  }


  // =======================================================
  // Footer
  // =======================================================

  const footer =
    step === 3
      ? {
          type: 'button' as const,

          label: '일정 생성하기',

          onPress: onGenerate,

          disabled: !canGoNext,
        }
      : {
          type: 'chevron' as const,

          onPress: goNext,

          disabled: !canGoNext,
        };


  // =======================================================
  // Render
  // =======================================================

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