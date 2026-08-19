import { Pressable, Text, View, type ViewStyle } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';
import type { Planner } from '@/lib/api/planner';

type Props = {
  open: boolean;
  onToggle: () => void;
  planners: Planner[];
  onSelect: (plannerId: number) => void;
  onCreateNew: () => void;
  style?: ViewStyle;
  /** true면 자체 "⌄" 트리거 버튼을 안 그림 — 다른 버튼(예: note/data의 원형 버튼)이
   * open을 대신 토글해줄 때, 트리거가 겹쳐 보이지 않게 쓴다. */
  hideTrigger?: boolean;
};

/** 타임라인/노트/데이터 화면 제목 옆에 붙는 작은 "⌄" 버튼 — 누르면 내가 만든 플래너 목록이
 * 떠서 바로 다른 여행으로 바꿔볼 수 있고, 맨 아래 "+ 새 여행 만들기"로 바로 새로 만들 수도 있음. */
export function TripSwitcher({ open, onToggle, planners, onSelect, onCreateNew, style, hideTrigger }: Props) {
  return (
    <View style={[style, open && styles.openWrapper]}>
      {!hideTrigger && (
        <Pressable onPress={onToggle} hitSlop={8} style={styles.chevronButton}>
          <Text style={styles.chevron}>{open ? '▲' : '⌄'}</Text>
        </Pressable>
      )}
      {open && (
        <View style={styles.dropdown}>
          {planners.length === 0 ? (
            <Text style={styles.emptyText}>만든 여행이 없어요</Text>
          ) : (
            planners.map((p) => (
              <Pressable key={p.plannerId} style={styles.row} onPress={() => onSelect(p.plannerId)}>
                <Text style={styles.rowText} numberOfLines={1}>
                  {p.title}
                </Text>
              </Pressable>
            ))
          )}
          <View style={styles.divider} />
          <Pressable style={styles.row} onPress={onCreateNew}>
            <Text style={styles.createText}>+ 새 여행 만들기</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = {
  // 드롭다운 열렸을 때 타임라인 카드들 뒤로 가려지지 않게 이 컴포넌트 전체를 앞으로 올림
  openWrapper: {
    zIndex: 900,
  },
  chevronButton: {
    width: 24,
    height: 24,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  chevron: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  dropdown: {
    position: 'absolute' as const,
    top: 28,
    left: 0,
    minWidth: 200,
    maxHeight: 240,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    boxShadow: '0px 4px 16px rgba(0, 31, 97, 0.12)',
    paddingVertical: 6,
    zIndex: 900,
  },
  row: {
    paddingHorizontal: 14,
    paddingVertical: 8,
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
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEF1F6',
    marginVertical: 4,
  },
  createText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
  },
};
