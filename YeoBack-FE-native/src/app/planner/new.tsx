import {
  useRouter,
} from 'expo-router';

import {
  Pressable,
  Text,
  View,
} from 'react-native';

import {
  ModalCard,
} from '@/components/common/ModalCard';

import {
  EditPlanIcon,
  SparkleIcon,
  UploadTrayIcon,
} from '@/components/planner/modalIcons';

import {
  Colors,
  FontFamily,
} from '@/constants/theme';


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


const ROW_H =
  72;


export default function NewPlanScreen() {
  const router =
    useRouter();


  return (
    <ModalCard
      width={
        254
      }

      height={
        217
      }

      onRequestClose={() =>
        router.back()
      }

      style={{
        borderWidth:
          1,

        borderColor:
          Colors.primaryMuted,
      }}
    >

      {/* AI 추천 */}

      <Pressable
        onPress={() =>
          router.push(
            '/planner/ai-recommend/plan',
          )
        }

        style={abs(
          0,
          0,
          254,
          ROW_H,
        )}
      >
        <View
          style={abs(
            20,
            26,
            20,
            20,
          )}
        >
          <SparkleIcon
            size={
              20
            }
          />
        </View>


        <Text
          style={[
            abs(
              50,
              28,
              190,
              20,
            ),

            styles.label,
          ]}
        >
          AI 추천 일정 생성
        </Text>
      </Pressable>


      <View
        style={[
          abs(
            16,
            ROW_H,
            222,
            1,
          ),

          styles.divider,
        ]}
      />


      {/* 직접 계획 */}

      <Pressable
        onPress={() =>
          router.push(
            '/planner/self-plan',
          )
        }

        style={abs(
          0,
          ROW_H,
          254,
          ROW_H,
        )}
      >
        <View
          style={[
            abs(
              6,
              4,
              242,
              64,
            ),

            styles.activeRow,
          ]}
        />


        <View
          style={abs(
            26,
            24,
            20,
            20,
          )}
        >
          <EditPlanIcon
            size={
              20
            }
          />
        </View>


        <Text
          style={[
            abs(
              56,
              26,
              180,
              20,
            ),

            styles.label,
          ]}
        >
          일정 직접 계획
        </Text>
      </Pressable>


      <View
        style={[
          abs(
            16,
            ROW_H *
              2,
            222,
            1,
          ),

          styles.divider,
        ]}
      />


      {/* 불러오기 */}

      <Pressable
        onPress={() =>
          router.push(
            '/planner/load',
          )
        }

        style={abs(
          0,
          ROW_H *
            2,
          254,
          ROW_H,
        )}
      >
        <View
          style={abs(
            20,
            26,
            20,
            20,
          )}
        >
          <UploadTrayIcon
            size={
              20
            }
          />
        </View>


        <Text
          style={[
            abs(
              50,
              28,
              190,
              20,
            ),

            styles.label,
          ]}
        >
          일정 불러오기
        </Text>
      </Pressable>

    </ModalCard>
  );
}


const styles = {
  divider: {
    backgroundColor:
      Colors.primaryMuted,
  },


  label: {
    fontFamily:
      FontFamily.medium,

    fontSize:
      14,

    color:
      Colors.primary,
  },


  activeRow: {
    position:
      'absolute' as const,

    borderRadius:
      8,

    borderWidth:
      1,

    borderColor:
      Colors.primary,
  },
};