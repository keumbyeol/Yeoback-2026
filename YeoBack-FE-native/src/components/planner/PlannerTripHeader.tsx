import { Pressable, Text, View } from 'react-native';

import { Colors, FontFamily } from '@/constants/theme';

import { FilterIcon } from './icons';

type Props = {
  /** Left inset of the content pane inside the full canvas (313 when Sidebar is present). */
  left: number;
  /** Top inset of the content pane inside the full canvas (96 below Header). */
  top: number;
  title: string;
  dateRange: string;
  onFilterPress?: () => void;
};

const abs = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/**
 * Shared trip title block reused across the Timeline / Note / Data planner screens:
 * trip title (logo font) + date range, plus the circular filter/sort button at the
 * top-right of the content pane.
 */
export function PlannerTripHeader({ left, top, title, dateRange, onFilterPress }: Props) {
  return (
    <View style={[abs(left, top, 1343, 205), { pointerEvents: 'box-none' }]}>
      <Text style={[abs(163, 100, 300, 40), { fontFamily: FontFamily.logo, fontSize: 30, color: Colors.primary }]}>
        {title}
      </Text>
      <Text style={[abs(163, 145, 300, 24), { fontFamily: FontFamily.regular, fontSize: 17, color: Colors.primary }]}>
        {dateRange}
      </Text>
      <Pressable onPress={onFilterPress} style={abs(1197, 169, 32, 32)}>
        <FilterIcon size={32} />
      </Pressable>
    </View>
  );
}
