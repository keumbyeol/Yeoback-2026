import {
  Fragment,
} from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ModalCard,
} from '@/common/components/modal/ModalCard';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';

import {
  SparkleIcon,
} from '../components/modalIcons';


const abs = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => ({
  position:
    'absolute' as const,

  left,
  top,

  ...(width !== undefined
    ? {
        width,
      }
    : {}),

  ...(height !== undefined
    ? {
        height,
      }
    : {}),
});


export const CARD_WIDTH =
  643;

export const CARD_HEIGHT =
  570;


export const CONTENT_TOP =
  148;

export const CONTENT_BOTTOM =
  505;


// =========================================================
// Stepper
// =========================================================

const STEP_LABELS = [
  '장소',
  '기간',
  '일정',
  '테마',
  '여행 강도',
  '예산',
] as const;


/**
 * 카드 중앙에 맞춤.
 *
 * 첫 점: 72
 * 마지막 점: 571
 * 중앙: 321.5
 */
const STEP_CENTER_X = [
  72,
  172,
  272,
  371,
  471,
  571,
];


const STEP_LINE_Y =
  111;

const STEP_CIRCLE =
  24;


// =========================================================
// Footer
// =========================================================

export type AiRecommendFooter =
  | {
      type:
        'chevron';

      onPress:
        () => void;

      disabled?:
        boolean;
    }

  | {
      type:
        'button';

      label:
        string;

      onPress:
        () => void;

      disabled?:
        boolean;
    }

  | {
      type:
        'none';
    };


type Props = {
  currentStep?:
    | 1
    | 2
    | 3
    | 4
    | 5
    | 6;

  footer:
    AiRecommendFooter;

  onBack?:
    () => void;

  showStepper?:
    boolean;

  children?:
    React.ReactNode;
};


// =========================================================
// Component
// =========================================================

export function AiRecommendModal({
  currentStep = 1,
  footer,
  onBack,
  showStepper = true,
  children,
}: Props) {
  return (
    <ModalCard
      width={
        CARD_WIDTH
      }
      height={
        CARD_HEIGHT
      }
      onRequestClose={
        onBack
      }
    >

      {/* =================================================
          Header
      ================================================= */}

      <View
        style={abs(
          24,
          18,
          20,
          20,
        )}
      >
        <SparkleIcon
          size={20}
        />
      </View>


      <Text
        style={[
          abs(
            50,
            16,
            400,
            22,
          ),
          styles.title,
        ]}
      >
        AI 추천 일정 생성
      </Text>


      <Text
        style={[
          abs(
            24,
            45,
            500,
            16,
          ),
          styles.subtitle,
        ]}
      >
        카테고리를 골라 간편하게 여행을 생성해 보세요
      </Text>


      <View
        style={[
          abs(
            24,
            66,
            CARD_WIDTH - 48,
            1,
          ),
          styles.divider,
        ]}
      />


      {/* =================================================
          Stepper
      ================================================= */}

      {showStepper && (
        <>
          <View
            style={[
              abs(
                STEP_CENTER_X[
                  0
                ],

                STEP_LINE_Y -
                  0.75,

                STEP_CENTER_X[
                  STEP_CENTER_X.length -
                    1
                ] -
                  STEP_CENTER_X[
                    0
                  ],

                1.5,
              ),

              styles.stepLine,
            ]}
          />


          {STEP_LABELS.map(
            (
              label,
              index,
            ) => {
              const step =
                (
                  index +
                  1
                ) as
                  | 1
                  | 2
                  | 3
                  | 4
                  | 5
                  | 6;


              const active =
                step ===
                currentStep;


              const completed =
                step <
                currentStep;


              const cx =
                STEP_CENTER_X[
                  index
                ];


              return (
                <Fragment
                  key={
                    step
                  }
                >
                  <View
                    style={[
                      abs(
                        cx -
                          STEP_CIRCLE /
                            2,

                        STEP_LINE_Y -
                          STEP_CIRCLE /
                            2,

                        STEP_CIRCLE,

                        STEP_CIRCLE,
                      ),

                      styles.stepCircle,

                      active
                        ? styles.stepCircleActive

                        : completed
                          ? styles.stepCircleCompleted

                          : styles.stepCircleInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepNumber,

                        {
                          color:
                            active ||
                            completed
                              ? Colors.white
                              : Colors.primary,
                        },
                      ]}
                    >
                      {step}
                    </Text>
                  </View>


                  <Text
                    style={[
                      abs(
                        cx -
                          40,

                        STEP_LINE_Y +
                          STEP_CIRCLE /
                            2 +
                          6,

                        80,

                        14,
                      ),

                      styles.stepLabel,

                      {
                        color:
                          active
                            ? Colors.primary

                            : completed
                              ? Colors.primary

                              : Colors.primaryShadow,

                        fontFamily:
                          active
                            ? FontFamily.semiBold
                            : FontFamily.regular,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </Fragment>
              );
            },
          )}
        </>
      )}


      {/* =================================================
          Content
      ================================================= */}

      {children}


      {/* =================================================
          Chevron
      ================================================= */}

      {footer.type ===
        'chevron' && (

        <Pressable
          disabled={
            footer.disabled
          }
          onPress={
            footer.onPress
          }
          hitSlop={10}
          style={[
            abs(
              CARD_WIDTH -
                46,

              CARD_HEIGHT -
                64,

              28,

              30,
            ),

            footer.disabled &&
              styles.disabled,
          ]}
        >
          <Text
            style={
              styles.chevron
            }
          >
            {'>'}
          </Text>
        </Pressable>
      )}


      {/* =================================================
          Button
      ================================================= */}

      {footer.type ===
        'button' && (

        <Pressable
          disabled={
            footer.disabled
          }
          onPress={
            footer.onPress
          }
          style={[
            abs(
              70,

              CARD_HEIGHT -
                70,

              CARD_WIDTH -
                140,

              42,
            ),

            styles.primaryButton,

            footer.disabled &&
              styles.disabled,
          ]}
        >
          <Text
            style={
              styles.primaryButtonLabel
            }
          >
            {
              footer.label
            }
          </Text>
        </Pressable>
      )}

    </ModalCard>
  );
}


// =========================================================
// Style
// =========================================================

const styles =
  StyleSheet.create({
    title: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        16,

      color:
        Colors.primary,
    },


    subtitle: {
      fontFamily:
        FontFamily.regular,

      fontSize:
        12,

      color:
        Colors.textBody,
    },


    divider: {
      backgroundColor:
        Colors.placeholder,
    },


    stepLine: {
      backgroundColor:
        Colors.primaryShadow,
    },


    stepCircle: {
      borderRadius:
        STEP_CIRCLE /
        2,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        Colors.white,
    },


    stepCircleActive: {
      backgroundColor:
        Colors.primary,
    },


    stepCircleCompleted: {
      backgroundColor:
        Colors.primary,
    },


    stepCircleInactive: {
      borderWidth:
        1.2,

      borderColor:
        Colors.primaryShadow,
    },


    stepNumber: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        12,
    },


    stepLabel: {
      fontSize:
        11,

      textAlign:
        'center',
    },


    chevron: {
      fontFamily:
        FontFamily.bold,

      fontSize:
        26,

      color:
        Colors.primary,
    },


    primaryButton: {
      borderWidth:
        1.5,

      borderColor:
        Colors.primary,

      borderRadius:
        10,

      alignItems:
        'center',

      justifyContent:
        'center',
    },


    primaryButtonLabel: {
      fontFamily:
        FontFamily.semiBold,

      fontSize:
        15,

      color:
        Colors.primary,
    },


    disabled: {
      opacity:
        0.35,
    },
  });