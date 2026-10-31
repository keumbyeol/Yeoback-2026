
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import CompanionModal from '@/features/planner/creation/modals/CompanionModal';
import PlannerPresenceAvatars from '@/features/planner/collaboration/components/PlannerPresenceAvatars';
import { usePlannerShare } from '@/features/planner/hooks/usePlannerShare';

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

export function ListButton({
  plannerId,
  activePanel = null,
  onClosePanel,
  onWishlist,
  onMapPlace,
  onShare,
}: Props) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [open, setOpen] = useState(false);
  const [companionModalOpen, setCompanionModalOpen] =
    useState(false);

  const { sharing, sharePlanner } = usePlannerShare();

  const handleTriggerPress = () => {
    if (activePanel !== null) {
      setOpen(false);
      onClosePanel?.();
      return;
    }

    setOpen((current) => !current);
  };

  const handlePress = (callback?: () => void) => {
    setOpen(false);
    callback?.();
  };

  const handleAddCompanion = () => {
    setOpen(false);
    setCompanionModalOpen(true);
  };

  const handleShare = async () => {
    setOpen(false);

    if (sharing) return;

    if (onShare) {
      onShare();
      return;
    }

    await sharePlanner(plannerId);
  };

  return (
    <>
      <View className="flex-row items-center justify-end gap-2">
        <PlannerPresenceAvatars plannerId={plannerId} />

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
                onPress={() => handlePress(onWishlist)}
              >
                <HeartIcon
                  size={isMobile ? 21 : 24}
                />
              </ListItem>

              <ListItem
                label="지도 & 장소"
                compact={isMobile}
                onPress={() => handlePress(onMapPlace)}
              >
                <MapIcon
                  size={isMobile ? 21 : 24}
                />
              </ListItem>

              <ListItem
                label={sharing ? '공유 중...' : '여행 공유하기'}
                compact={isMobile}
                disabled={sharing}
                onPress={() => {
                  void handleShare();
                }}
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
              isMobile ? 'h-9 w-9' : 'h-10 w-10'
            } ${
              open || activePanel !== null
                ? 'bg-surface'
                : ''
            }`}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <ListIcon size={isMobile ? 20 : 21} />
          </Pressable>
        </View>
      </View>

      <CompanionModal
        visible={companionModalOpen}
        onClose={() => setCompanionModalOpen(false)}
        plannerId={plannerId}
      />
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
        compact ? 'min-h-11 w-14' : 'min-h-12 w-16'
      } ${disabled ? 'opacity-50' : 'active:bg-primary-lighter'}`}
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
