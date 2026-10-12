
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';

import { getMyPlanners, type Planner } from '@/api/planner';
import {
  useActivePlannerId,
  setActivePlannerIdImmediate,
} from '@/features/planner/hooks/useActivePlanner';
import NewPlanModal from '@/features/planner/creation/modals/NewPlanModal';

type Props = {
  title?: string;
  onCreateNew?: () => void;
  style?: ViewStyle;
};

type DropdownPosition = {
  top: number;
  left: number;
};

export function TripSwitcher({
  title,
  onCreateNew,
  style,
}: Props) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isMobile = screenWidth < 768;
  const dropdownWidth = Math.max(0, Math.min(isMobile ? 260 : 290, screenWidth - 32));

  const [activePlannerId] = useActivePlannerId();
  const triggerRef = useRef<View>(null);

  const [open, setOpen] = useState(false);
  const [newPlanModalOpen, setNewPlanModalOpen] = useState(false);
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition>({
    top: 0,
    left: 0,
  });

  const activePlanner = planners.find((planner) => planner.plannerId === activePlannerId);
  const displayedTitle = title || activePlanner?.title || '여행 선택';

  const loadPlanners = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyPlanners();
      setPlanners(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('여행 목록 조회 실패:', error);
      setPlanners([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlanners();
  }, [loadPlanners]);

  const openDropdown = () => {
    void loadPlanners();

    const node = triggerRef.current;
    if (!node?.measureInWindow) {
      setDropdownPosition({
        top: 48,
        left: Math.max(16, (screenWidth - dropdownWidth) / 2),
      });
      setOpen(true);
      return;
    }

    node.measureInWindow((x, y, width, height) => {
      const left = Math.max(
        16,
        Math.min(
          x + width / 2 - dropdownWidth / 2,
          screenWidth - dropdownWidth - 16,
        ),
      );

      const estimatedHeight = Math.min(340, screenHeight * 0.6);
      const below = y + height + 8;
      const top = below + estimatedHeight > screenHeight - 16
        ? Math.max(16, y - estimatedHeight - 8)
        : below;

      setDropdownPosition({ top, left });
      setOpen(true);
    });
  };

  const handleToggle = () => {
    if (open) {
      setOpen(false);
    } else {
      openDropdown();
    }
  };

  const handleSelect = async (plannerId: number) => {
    setOpen(false);
    if (plannerId === activePlannerId) return;

    try {
      await setActivePlannerIdImmediate(plannerId);
    } catch (error) {
      console.error('여행 전환 실패:', error);
    }
  };

  const handleCreateNew = () => {
    setOpen(false);

    if (onCreateNew) {
      onCreateNew();
      return;
    }

    setNewPlanModalOpen(true);
  };

  return (
    <>
      <View className="relative z-[9999] min-w-0" style={style}>
        <View ref={triggerRef} collapsable={false}>
          <Pressable
            onPress={handleToggle}
            accessibilityRole="button"
            accessibilityLabel={`${displayedTitle}, 여행 변경`}
            accessibilityState={{ expanded: open }}
            className={`flex-row items-center justify-center gap-2 rounded-lg ${
              isMobile ? 'px-2 py-2' : 'px-3 py-2'
            }`}
            style={({ pressed }) => ({
              backgroundColor: pressed || open ? '#EAF2FF' : 'transparent',
            })}
          >
            <Text
              className={`min-w-0 shrink font-pretendard-light text-text ${
                isMobile ? 'text-[14px]' : 'text-[18px]'
              }`}
              numberOfLines={1}
            >
              {displayedTitle}
            </Text>

            <Text className="shrink-0 text-[11px] text-text">
              {open ? '▲' : '▼'}
            </Text>
          </Pressable>
        </View>

        <Modal
          visible={open}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setOpen(false)}
        >
          <View className="flex-1">
            <Pressable
              className="absolute inset-0"
              onPress={() => setOpen(false)}
            />

            <View
              className="absolute overflow-hidden rounded-2xl border border-[#D8E5F5] bg-[#F8FBFF] shadow-lg"
              style={{
                top: dropdownPosition.top,
                left: dropdownPosition.left,
                width: dropdownWidth,
                maxHeight: Math.min(340, screenHeight * 0.6),
                elevation: 12,
              }}
            >
              <View className="border-b border-[#E0EAF7] bg-[#EDF4FF] px-4 py-3">
                <Text className="font-pretendard-semibold text-[14px] text-text">
                  내 여행 목록
                </Text>
                <Text className="mt-1 font-pretendard-regular text-[11px] text-text-secondary">
                  여행을 선택하면 해당 플래너로 전환돼요
                </Text>
              </View>

              <ScrollView
                className="min-h-0"
                style={{ flexGrow: 0 }}
                showsVerticalScrollIndicator={false}
              >
                {loading ? (
                  <Text className="px-4 py-5 font-pretendard-regular text-[13px] text-text-secondary">
                    여행 불러오는 중...
                  </Text>
                ) : planners.length === 0 ? (
                  <Text className="px-4 py-5 font-pretendard-regular text-[13px] text-text-secondary">
                    만든 여행이 없어요
                  </Text>
                ) : (
                  <View className="gap-1 p-2">
                    {planners.map((planner) => {
                      const selected = planner.plannerId === activePlannerId;

                      return (
                        <Pressable
                          key={planner.plannerId}
                          onPress={() => void handleSelect(planner.plannerId)}
                          className={`min-h-12 flex-row items-center gap-3 rounded-xl px-3 py-2.5 ${
                            selected
                              ? 'border border-[#B8D2F5] bg-[#E7F1FF]'
                              : 'border border-transparent bg-white/70'
                          }`}
                          style={({ pressed }) => ({
                            opacity: pressed ? 0.65 : 1,
                          })}
                        >
                          <View
                            className={`h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              selected ? 'bg-[#D1E5FF]' : 'bg-[#EEF3FA]'
                            }`}
                          >
                            <Text className="font-pretendard-semibold text-[14px] text-text">
                              {selected ? '✓' : '✈'}
                            </Text>
                          </View>

                          <Text
                            className={`min-w-0 flex-1 text-[13px] text-text ${
                              selected
                                ? 'font-pretendard-semibold'
                                : 'font-pretendard-regular'
                            }`}
                            numberOfLines={1}
                          >
                            {planner.title}
                          </Text>

                          {selected && (
                            <Text className="font-pretendard-medium text-[10px] text-text-secondary">
                              선택 중
                            </Text>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </ScrollView>

              <View className="border-t border-[#E0EAF7] bg-[#F1F6FD] p-2">
                <Pressable
                  onPress={handleCreateNew}
                  className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-[#B8D2F5] bg-white/80 px-3"
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.65 : 1,
                  })}
                >
                  <Text className="font-pretendard-semibold text-[14px] text-text">
                    + 새 여행 만들기
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>

      <NewPlanModal
        visible={newPlanModalOpen}
        onClose={() => setNewPlanModalOpen(false)}
      />
    </>
  );
}
