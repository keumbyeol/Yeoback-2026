
import { useState, type ReactNode } from 'react';

import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useEffect, useRef } from 'react';

import {
  usePlannerShare,
  type PlannerShareToast,
} from '@/features/planner/hooks/usePlannerShare';

import CompanionModal from '@/features/planner/creation/modals/CompanionModal';
import PlannerPresenceAvatars from '@/features/planner/collaboration/components/PlannerPresenceAvatars';

import {
  CompanionAddIcon,
  HeartIcon,
  ListIcon,
  MapIcon,
  ShareIcon,
} from './icons';

type PanelType = 'wishlist' | 'map' | null;

type Props = {
  plannerId: number;
  activePanel?: PanelType;
  onClosePanel?: () => void;
  onWishlist?: () => void;
  onMapPlace?: () => void;
  onShare?: () => void;
};

type ListItemProps = {
  label: string;
  onPress?: () => void;
  children: ReactNode;
  compact?: boolean;
  disabled?: boolean;
};

type ShareToastViewProps = {
  toast: PlannerShareToast;
};

function ShareToastView({
  toast,
}: ShareToastViewProps) {
  const opacity = useRef(
    new Animated.Value(0),
  ).current;

  const translateY = useRef(
    new Animated.Value(-15),
  ).current;

  useEffect(() => {
    if (!toast) return;

    opacity.setValue(0);
    translateY.setValue(-15);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 9,
        tension: 75,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      opacity.stopAnimation();
      translateY.stopAnimation();
    };
  }, [toast?.id, opacity, translateY]);

  if (!toast) return null;

  const success = toast.type === 'success';

  return (
    <View
      pointerEvents="none"
      className="absolute left-0 right-0 top-5 z-[9999] items-center px-4"
    >
      <Animated.View
        className="w-full max-w-[420px] flex-row items-center rounded-xl border border-border bg-white px-4 py-3"
        style={{
          opacity,
          transform: [{ translateY }],
          shadowColor: '#253449',
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <View
          className={`mr-3 h-8 w-8 items-center justify-center rounded-full ${
            success
              ? 'bg-primary-lighter'
              : 'bg-[#FFF0F1]'
          }`}
        >
          <Text
            className={`font-pretendard-bold text-base ${
              success
                ? 'text-primary-dark'
                : 'text-[#D95B65]'
            }`}
          >
            {success ? '✓' : '!'}
          </Text>
        </View>

        <Text className="flex-1 font-pretendard text-sm text-text">
          {toast.message}
        </Text>
      </Animated.View>
    </View>
  );
}

export function ListButton({
  plannerId,
  activePanel = null,
  onClosePanel,
  onWishlist,
  onMapPlace,
}: Props) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [open, setOpen] = useState(false);

  const [
    companionModalOpen,
    setCompanionModalOpen,
  ] = useState(false);

  const [
    shareModalOpen,
    setShareModalOpen,
  ] = useState(false);

  const {
    sharing,
    sharePlanner,
    toast,
  } = usePlannerShare();

  const handleTriggerPress = () => {
    if (activePanel !== null) {
      setOpen(false);
      onClosePanel?.();
      return;
    }

    setOpen((current) => !current);
  };

  const handlePress = (
    callback?: () => void,
  ) => {
    setOpen(false);
    callback?.();
  };

  const handleAddCompanion = () => {
    setOpen(false);
    setCompanionModalOpen(true);
  };

  const handleShare = () => {
    setOpen(false);

    if (sharing) return;

    setShareModalOpen(true);
  };

  const handleConfirmShare = async () => {
    if (sharing) return;

    const result =
      await sharePlanner(plannerId);

    // 성공과 실패 모두 확인 모달을 닫고
    // 훅에서 설정한 토스트 메시지를 표시합니다.
    setShareModalOpen(false);

    if (result) {
      console.log(
        '[PlannerShare] 공유 완료:',
        result,
      );
    }
  };

  return (
    <>
      <View className="flex-row items-center justify-end gap-2">
        <PlannerPresenceAvatars
          plannerId={plannerId}
        />

        <View className="relative z-[2000]">
          {open && (
            <Pressable
              className="absolute z-0"
              style={{
                top: -10000,
                left: -10000,
                right: -10000,
                bottom: -10000,
              }}
              onPress={() => setOpen(false)}
            />
          )}

          {open && (
            <View
              className={`absolute right-0 z-[2] flex-row items-center rounded-xl border border-border bg-white/95 shadow-sm ${
                isMobile
                  ? 'top-11 gap-0.5 px-1 py-1.5'
                  : 'top-12 gap-1 px-2 py-2'
              }`}
            >
              <ListItem
                label="일행 추가"
                compact={isMobile}
                onPress={handleAddCompanion}
              >
                <CompanionAddIcon
                  size={isMobile ? 21 : 24}
                />
              </ListItem>

              <ListItem
                label="찜 목록"
                compact={isMobile}
                onPress={() =>
                  handlePress(onWishlist)
                }
              >
                <HeartIcon
                  size={isMobile ? 21 : 24}
                />
              </ListItem>

              <ListItem
                label="지도 & 장소"
                compact={isMobile}
                onPress={() =>
                  handlePress(onMapPlace)
                }
              >
                <MapIcon
                  size={isMobile ? 21 : 24}
                />
              </ListItem>

              <ListItem
                label={
                  sharing
                    ? '공유 중...'
                    : '여행 공유하기'
                }
                compact={isMobile}
                disabled={sharing}
                onPress={handleShare}
              >
                <ShareIcon
                  size={isMobile ? 21 : 24}
                />
              </ListItem>
            </View>
          )}

          <Pressable
            onPress={handleTriggerPress}
            className={`z-[3] items-center justify-center rounded-full border border-border bg-white/80 shadow-sm ${
              isMobile
                ? 'h-9 w-9'
                : 'h-10 w-10'
            } ${
              open || activePanel !== null
                ? 'bg-surface'
                : ''
            }`}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <ListIcon
              size={isMobile ? 20 : 21}
            />
          </Pressable>
        </View>
      </View>

      <CompanionModal
        visible={companionModalOpen}
        onClose={() =>
          setCompanionModalOpen(false)
        }
        plannerId={plannerId}
      />

      {/* 여행 공유 확인 모달 */}
      <Modal
        visible={shareModalOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!sharing) {
            setShareModalOpen(false);
          }
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-5">
          <Pressable
            className="absolute inset-0"
            disabled={sharing}
            onPress={() =>
              setShareModalOpen(false)
            }
          />

          <View
            className="w-full max-w-[420px] rounded-modal bg-white px-7 pb-7 pt-5"
            style={{
              shadowColor: '#253449',
              shadowOpacity: 0.12,
              shadowRadius: 24,
              shadowOffset: {
                width: 0,
                height: 10,
              },
              elevation: 12,
            }}
          >
            <Pressable
              disabled={sharing}
              onPress={() =>
                setShareModalOpen(false)
              }
              className="self-end rounded-full px-2 py-1"
              accessibilityLabel="공유 창 닫기"
            >
              <Text className="font-pretendard text-xl text-text-muted">
                ×
              </Text>
            </Pressable>

            <View className="mt-2 items-center">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-lighter">
                <ShareIcon size={29} />
              </View>

              <Text className="mt-5 text-center font-pretendard-bold text-xl text-text">
                여행을 공유하시겠어요?
              </Text>

              <Text className="mt-3 text-center font-pretendard text-sm leading-6 text-text-secondary">
                소중한 여행 일정을 다른 여행자들과 나눠보세요.
                {'\n'}
                공유된 여행은 누구나 미리 볼 수 있고,
                {'\n'}
                자신의 플래너로 불러올 수 있어요.
              </Text>
            </View>

            <View className="mt-8 flex-row gap-3">
              <Pressable
                disabled={sharing}
                onPress={() =>
                  setShareModalOpen(false)
                }
                className={`h-12 flex-1 items-center justify-center rounded-button bg-background ${
                  sharing
                    ? 'opacity-50'
                    : ''
                }`}
              >
                <Text className="font-pretendard-semibold text-sm text-text-secondary">
                  취소
                </Text>
              </Pressable>

              <Pressable
                disabled={sharing}
                onPress={() => {
                  void handleConfirmShare();
                }}
                className={`h-12 flex-1 flex-row items-center justify-center gap-2 rounded-button bg-primary ${
                  sharing
                    ? 'opacity-70'
                    : ''
                }`}
              >
                {sharing && (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                  />
                )}

                <Text className="font-pretendard-semibold text-sm text-white">
                  {sharing
                    ? '공유 중...'
                    : '공유하기'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* 공유 결과 토스트 */}
      <ShareToastView toast={toast} />
    </>
  );
}

function ListItem({
  label,
  onPress,
  children,
  compact = false,
  disabled = false,
}: ListItemProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`items-center justify-center gap-1 rounded-lg ${
        compact
          ? 'min-h-11 w-14'
          : 'min-h-12 w-16'
      } ${
        disabled
          ? 'opacity-50'
          : 'active:bg-primary-lighter'
      }`}
    >
      <View className="h-6 items-center justify-center">
        {children}
      </View>

      <Text
        className="font-pretendard text-[10px] text-text"
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default ListButton;
