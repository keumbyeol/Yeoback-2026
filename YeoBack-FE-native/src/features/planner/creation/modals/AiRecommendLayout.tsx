import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ModalCard } from '@/common/components/modal/ModalCard';
import { Colors } from '@/constants/theme';
import { SparkleIcon } from '../components/modalIcons';

export const CARD_WIDTH = 643;
export const CARD_HEIGHT = 570;
export const CONTENT_TOP = 148;
export const CONTENT_BOTTOM = 505;

const STEP_LABELS = ['장소', '기간', '일정', '테마', '여행 강도', '예산'] as const;

export type AiRecommendFooter =
  | { type: 'chevron'; onPress: () => void; disabled?: boolean }
  | { type: 'button'; label: string; onPress: () => void; disabled?: boolean }
  | { type: 'none' };

type Props = {
  currentStep?: 1 | 2 | 3 | 4 | 5 | 6;
  footer: AiRecommendFooter;
  onBack?: () => void;
  onClose?: () => void;
  showStepper?: boolean;
  children?: ReactNode;
};

export function AiRecommendModal({
  currentStep = 1,
  footer,
  onBack,
  onClose,
  showStepper = true,
  children,
}: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(CARD_WIDTH, Math.max(280, windowWidth - 32));
  const compact = width < 460;

  return (
    <ModalCard
      width={width}
      height={CARD_HEIGHT}
      onRequestClose={onClose ?? onBack}
    >
      <View className="min-h-0 flex-1 px-5 pt-4 tablet:px-6">
        <View className="flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1">
            <View className="flex-row items-center gap-1.5">
              <SparkleIcon size={20} />
              <Text className="shrink font-pretendard-semibold text-[16px]" style={{ color: Colors.primary }}>
                AI 추천 일정 생성
              </Text>
            </View>
            <Text className="mt-1 font-pretendard text-[12px]" style={{ color: Colors.textBody }}>
              카테고리를 골라 간편하게 여행을 생성해 보세요
            </Text>
          </View>
          {onClose && (
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="AI 추천 닫기"
              className="h-8 w-8 items-center justify-center rounded-full active:bg-[#EEF2F7]"
            >
              <Ionicons name="close" size={23} color={Colors.primary} />
            </Pressable>
          )}
        </View>

        <View className="mt-3 h-px w-full" style={{ backgroundColor: Colors.placeholder }} />

        {showStepper && (
          <View className="mt-5 flex-row justify-between">
            {STEP_LABELS.map((label, index) => {
              const number = index + 1;
              const selected = number <= currentStep;
              return (
                <View key={label} className="min-w-0 flex-1 items-center gap-1.5">
                  <View
                    className="h-6 w-6 items-center justify-center rounded-full border"
                    style={{
                      backgroundColor: selected ? Colors.primary : Colors.white,
                      borderColor: selected ? Colors.primary : Colors.primaryShadow,
                    }}
                  >
                    <Text
                      className="font-pretendard-semibold text-[12px]"
                      style={{ color: selected ? Colors.white : Colors.primary }}
                    >
                      {number}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    className={`text-center text-[10px] ${number === currentStep ? 'font-pretendard-semibold' : 'font-pretendard'}`}
                    style={{ color: selected ? Colors.primary : Colors.primaryShadow }}
                  >
                    {compact && label === '여행 강도' ? '강도' : label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <ScrollView
          className="min-h-0 flex-1"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 18 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full self-center" style={{ maxWidth: 544 }}>
            {children}
          </View>
        </ScrollView>

        {footer.type !== 'none' && (
          <View className="min-h-[62px] justify-center pb-3">
            {footer.type === 'chevron' ? (
              <Pressable
                onPress={footer.onPress}
                disabled={footer.disabled}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="다음 단계"
                className={`h-10 w-10 self-end items-center justify-center ${footer.disabled ? 'opacity-35' : ''}`}
              >
                <Ionicons name="chevron-forward" size={28} color={Colors.primary} />
              </Pressable>
            ) : (
              <Pressable
                onPress={footer.onPress}
                disabled={footer.disabled}
                className={`h-[42px] w-full max-w-[503px] self-center items-center justify-center rounded-[10px] border active:opacity-70 ${footer.disabled ? 'opacity-35' : ''}`}
                style={{ borderColor: Colors.primary, borderWidth: 1.5 }}
              >
                <Text className="font-pretendard-semibold text-[15px]" style={{ color: Colors.primary }}>
                  {footer.label}
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
    </ModalCard>
  );
}
