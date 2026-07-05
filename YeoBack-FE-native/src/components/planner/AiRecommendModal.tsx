import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ModalCard } from '@/components/common/ModalCard';
import { Colors, FontFamily } from '@/constants/theme';

import { SparkleIcon } from './modalIcons';

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

export const CARD_WIDTH = 643;
export const CARD_HEIGHT = 570;

/** Content area children should stay within this vertical band (below the
 * shared header/stepper, above the footer control). */
export const CONTENT_TOP = 148;
export const CONTENT_BOTTOM = 505;

const STEP_LABELS = ['장소', '기간', '일정', '테마', '여행 강도', '예산'] as const;
const STEP_CENTER_X = [70, 159, 247, 335, 424, 514];
const STEP_LINE_Y = 111;
const STEP_CIRCLE = 24;

export type AiRecommendFooter =
  | { type: 'chevron'; onPress: () => void }
  | { type: 'button'; label: string; onPress: () => void }
  | { type: 'none' };

type Props = {
  /** Which of the 6 fixed wizard steps is highlighted in the stepper. */
  currentStep: 1 | 2 | 3 | 4 | 5 | 6;
  footer: AiRecommendFooter;
  children?: React.ReactNode;
};

/**
 * Shared chrome for the "AI 추천 플랜" wizard (Figma frames literally named
 * "re:AI Recommend Plan" x6 + "re:AI Recommend Loding"): the 643x570 white
 * card, header (sparkle + title + subtitle), the 6-step progress dots, and a
 * footer control (a lone forward chevron on most steps, a full-width primary
 * button on the last step, or nothing on the loading screen).
 *
 * Each step screen renders its own step-specific content as `children`,
 * absolutely positioned with coordinates relative to the card's own origin
 * (see CONTENT_TOP/CONTENT_BOTTOM for the safe vertical band).
 */
export function AiRecommendModal({ currentStep, footer, children }: Props) {
  const router = useRouter();

  return (
    <ModalCard width={CARD_WIDTH} height={CARD_HEIGHT} onRequestClose={() => router.back()}>
      <View style={abs(24, 18, 20, 20)}>
        <SparkleIcon size={20} />
      </View>
      <Text style={[abs(50, 16, 400, 22), styles.title]}>AI 추천 일정 생성</Text>
      <Text style={[abs(24, 45, 500, 16), styles.subtitle]}>카테고리를 골라 간편하게 여행을 생성해 보세요</Text>
      <View style={[abs(24, 66, CARD_WIDTH - 48, 1), styles.divider]} />

      <View
        style={[
          abs(STEP_CENTER_X[0], STEP_LINE_Y - 0.75, STEP_CENTER_X[STEP_CENTER_X.length - 1] - STEP_CENTER_X[0], 1.5),
          styles.stepLine,
        ]}
      />
      {STEP_LABELS.map((label, i) => {
        const step = (i + 1) as 1 | 2 | 3 | 4 | 5 | 6;
        const active = step === currentStep;
        const cx = STEP_CENTER_X[i];
        return (
          <Fragment key={step}>
            <View
              style={[
                abs(cx - STEP_CIRCLE / 2, STEP_LINE_Y - STEP_CIRCLE / 2, STEP_CIRCLE, STEP_CIRCLE),
                styles.stepCircle,
                active ? styles.stepCircleActive : styles.stepCircleInactive,
              ]}
            >
              <Text style={[styles.stepNumber, { color: active ? Colors.white : Colors.primary }]}>{step}</Text>
            </View>
            <Text
              style={[
                abs(cx - 40, STEP_LINE_Y + STEP_CIRCLE / 2 + 6, 80, 14),
                styles.stepLabel,
                {
                  color: active ? Colors.primary : Colors.primaryShadow,
                  fontFamily: active ? FontFamily.semiBold : FontFamily.regular,
                },
              ]}
            >
              {label}
            </Text>
          </Fragment>
        );
      })}

      {children}

      {footer.type === 'chevron' && (
        <Pressable onPress={footer.onPress} hitSlop={10} style={abs(CARD_WIDTH - 46, CARD_HEIGHT - 64, 28, 30)}>
          <Text style={styles.chevron}>{'>'}</Text>
        </Pressable>
      )}
      {footer.type === 'button' && (
        <Pressable
          onPress={footer.onPress}
          style={[abs(70, CARD_HEIGHT - 70, CARD_WIDTH - 140, 42), styles.primaryButton]}
        >
          <Text style={styles.primaryButtonLabel}>{footer.label}</Text>
        </Pressable>
      )}
    </ModalCard>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textBody,
  },
  divider: {
    backgroundColor: Colors.placeholder,
  },
  stepLine: {
    backgroundColor: Colors.primaryShadow,
  },
  stepCircle: {
    borderRadius: STEP_CIRCLE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  stepCircleActive: {
    backgroundColor: Colors.primary,
  },
  stepCircleInactive: {
    borderWidth: 1.2,
    borderColor: Colors.primaryShadow,
  },
  stepNumber: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
  stepLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  chevron: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: Colors.primary,
  },
  primaryButton: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
});
