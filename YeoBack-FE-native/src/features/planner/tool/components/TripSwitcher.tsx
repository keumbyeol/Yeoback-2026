import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';

import { getMyPlanners, type Planner } from '@/api/planner';
import { Colors, FontFamily } from '@/constants/theme';
import { setActivePlannerIdImmediate } from '@/features/planner/hooks/useActivePlanner';
import { PlusCircleIcon } from './icons';

type Props = {
  onCreateNew?: () => void;
  style?: ViewStyle;
};

type DropdownPosition = {
  top: number;
  left: number;
};

/**
 * 여러 플래너 화면에서 공통으로 사용하는 여행 전환 버튼.
 *
 * - + 버튼 클릭 → 여행 목록 열기
 * - 여행 선택 → active planner 변경 후 닫기
 * - 새 여행 만들기 → 닫은 뒤 이동
 * - 스위처 바깥 아무 곳 클릭 → 자동으로 닫기
 */
export function TripSwitcher({
  onCreateNew,
  style,
}: Props) {
  const router = useRouter();

  const triggerRef = useRef<any>(null);

  const [open, setOpen] = useState(false);
  const [planners, setPlanners] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(false);

  const [dropdownPosition, setDropdownPosition] =
    useState<DropdownPosition>({
      top: 0,
      left: 0,
    });

  useEffect(() => {
    let cancelled = false;

    const loadPlanners = async () => {
      setLoading(true);

      try {
        const data = await getMyPlanners();

        if (!cancelled) {
          setPlanners(
            Array.isArray(data) ? data : [],
          );
        }
      } catch {
        if (!cancelled) {
          setPlanners([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadPlanners();

    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * + 버튼의 실제 화면 위치를 구해서
   * Modal 안의 dropdown을 바로 아래에 표시한다.
   *
   * 이렇게 하면 Modal의 바깥 영역 전체를 클릭 감지 영역으로
   * 사용할 수 있어서 어느 화면에서든 바깥 클릭 닫기가 가능하다.
   */
  const openDropdown = () => {
    const node = triggerRef.current;

    if (!node?.measureInWindow) {
      setOpen(true);
      return;
    }

    node.measureInWindow(
      (
        x: number,
        y: number,
        width: number,
        height: number,
      ) => {
        setDropdownPosition({
          left: x,
          top: y + height + 4,
        });

        setOpen(true);
      },
    );
  };

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }

    openDropdown();
  };

  const handleSelect = async (
    plannerId: number,
  ) => {
    setOpen(false);

    await setActivePlannerIdImmediate(
      plannerId,
    );
  };

  const handleCreateNew = () => {
    setOpen(false);

    if (onCreateNew) {
      onCreateNew();
      return;
    }

    router.push('/planner/new');
  };

  return (
    <View style={[styles.container, style]}>
      <Pressable
        ref={triggerRef}
        onPress={handleToggle}
        hitSlop={8}
        style={({ pressed }) => [
          styles.trigger,
          pressed && styles.triggerPressed,
        ]}
      >
        <PlusCircleIcon size={26} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.modalRoot}>
          {/* 바깥 아무 곳 클릭 시 닫힘 */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
          />

          {/* 실제 스위처 목록 */}
          <View
            style={[
              styles.dropdown,
              {
                top: dropdownPosition.top,
                left: dropdownPosition.left,
              },
            ]}
          >
            {loading ? (
              <Text style={styles.emptyText}>
                여행 불러오는 중...
              </Text>
            ) : planners.length === 0 ? (
              <Text style={styles.emptyText}>
                만든 여행이 없어요
              </Text>
            ) : (
              planners.map((planner) => (
                <Pressable
                  key={planner.plannerId}
                  style={({ pressed }) => [
                    styles.row,
                    pressed &&
                      styles.rowPressed,
                  ]}
                  onPress={() =>
                    handleSelect(
                      planner.plannerId,
                    )
                  }
                >
                  <Text
                    style={styles.rowText}
                    numberOfLines={1}
                  >
                    {planner.title}
                  </Text>
                </Pressable>
              ))
            )}

            <View style={styles.divider} />

            <Pressable
              style={({ pressed }) => [
                styles.row,
                pressed &&
                  styles.rowPressed,
              ]}
              onPress={handleCreateNew}
            >
              <Text style={styles.createText}>
                + 새 여행 만들기
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 9999,
    elevation: 9999,
  },

  trigger: {
    width: 28,
    height: 28,

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: 14,
  },

  triggerPressed: {
    backgroundColor: '#EAF2FF',
  },

  modalRoot: {
    flex: 1,
  },

  dropdown: {
    position: 'absolute',

    width: 250,

    backgroundColor: '#FFFFFF',

    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,

    paddingVertical: 6,

    shadowColor: '#001F61',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,

    elevation: 10000,
  },

  row: {
    minHeight: 48,

    paddingHorizontal: 16,
    paddingVertical: 12,

    justifyContent: 'center',

    backgroundColor: '#FFFFFF',
  },

  rowPressed: {
    backgroundColor: '#F5F8FF',
  },

  rowText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },

  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,

    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  divider: {
    height: 1,
    backgroundColor: '#EEF1F6',
    marginVertical: 2,
  },

  createText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
  },
});
