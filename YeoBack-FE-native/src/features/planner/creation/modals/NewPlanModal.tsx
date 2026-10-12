
import { useState, type ReactNode } from 'react';
import { useRouter } from 'expo-router';
import {
  Modal,
  Platform,
  Pressable,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  EditPlanIcon,
  SparkleIcon,
  UploadTrayIcon,
} from '@/features/planner/creation/components/modalIcons';

import AiRecommendPlanModal from '@/features/planner/creation/modals/AiRecommendPlan';
import AiRecommendLoading from '@/features/planner/creation/modals/AiRecommendLoading';
import SelfPlanModal from '@/features/planner/creation/modals/SelfPlanModal';

type NewPlanModalProps = {
  visible: boolean;
  onClose: () => void;
};

type ModalStage =
  | 'menu'
  | 'ai-plan'
  | 'ai-loading'
  | 'self-plan';

type MenuItemProps = {
  label: string;
  icon: ReactNode;
  onPress: () => void;
};

function MenuItem({
  label,
  icon,
  onPress,
}: MenuItemProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-[66px] w-full flex-row items-center gap-4 rounded-xl px-4 active:bg-[#EAF1F9]"
    >
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4FA]">
        {icon}
      </View>

      <Text className="min-w-0 flex-1 font-pretendard-medium text-[15px] text-[#173C76]">
        {label}
      </Text>
    </Pressable>
  );
}

export default function NewPlanModal({
  visible,
  onClose,
}: NewPlanModalProps) {
  const router = useRouter();

  const [stage, setStage] = useState<ModalStage>('menu');
  const [selfPlanSubmitting, setSelfPlanSubmitting] = useState(false);

  const close = () => {
    if (stage === 'ai-loading' || selfPlanSubmitting) {
      return;
    }

    setStage('menu');
    onClose();
  };

  const openPage = (
    route: '/planner/creation/load',
  ) => {
    setStage('menu');
    onClose();
    router.push(route);
  };

  const handleCompleted = () => {
    setStage('menu');
    onClose();
    router.replace('/planner/schedule/timeline');
  };

  const blurStyle: ViewStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        } as ViewStyle)
      : {};

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View className="flex-1">
        <View
          pointerEvents="none"
          className="absolute inset-0"
          style={blurStyle}
        />

        <Pressable
          onPress={close}
          disabled={
            stage === 'ai-loading' ||
            selfPlanSubmitting
          }
          className="absolute inset-0"
          accessibilityRole="button"
          accessibilityLabel="모달 닫기"
        />

        <View
          pointerEvents="box-none"
          className="flex-1 items-center justify-center px-4 py-6"
        >
          {stage === 'menu' && (
            <View
              className="w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#DCE5F0] bg-[#FCFDFE] p-3"
              style={{
                boxShadow:
                  '0px 8px 28px rgba(20, 45, 80, 0.12)',
                elevation: 8,
              }}
            >
              <View className="flex-row items-center justify-between px-3 pb-2 pt-2">
                <Text className="font-pretendard-semibold text-[17px] text-[#173C76]">
                  새 여행 만들기
                </Text>

                <Pressable
                  onPress={close}
                  accessibilityRole="button"
                  accessibilityLabel="닫기"
                  hitSlop={10}
                  className="h-8 w-8 items-center justify-center rounded-full"
                >
                  <Text className="font-pretendard text-[24px] leading-[28px] text-[#7185A1]">
                    ×
                  </Text>
                </Pressable>
              </View>

              <View className="mb-2 mt-1 h-px bg-[#E5EBF3]" />

              <MenuItem
                label="AI 추천 일정 생성"
                icon={<SparkleIcon size={20} />}
                onPress={() => setStage('ai-plan')}
              />

              <View className="mx-3 h-px bg-[#EDF1F6]" />

              <MenuItem
                label="일정 직접 계획"
                icon={<EditPlanIcon size={20} />}
                onPress={() => setStage('self-plan')}
              />

              <View className="mx-3 h-px bg-[#EDF1F6]" />

              <MenuItem
                label="일정 불러오기"
                icon={<UploadTrayIcon size={20} />}
                onPress={() =>
                  openPage('/planner/creation/load')
                }
              />
            </View>
          )}

          {stage === 'ai-plan' && (
            <AiRecommendPlanModal
              onClose={close}
              onBackToMenu={() => setStage('menu')}
              onGenerate={() => setStage('ai-loading')}
            />
          )}

          {stage === 'ai-loading' && (
            <AiRecommendLoading
              onCompleted={handleCompleted}
              onRetry={() => setStage('ai-plan')}
            />
          )}

          {stage === 'self-plan' && (
            <SelfPlanModal
              onClose={close}
              onCompleted={handleCompleted}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}
