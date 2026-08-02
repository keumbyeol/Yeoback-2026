import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { PlannerViewToggle } from '@/components/planner/PlannerViewToggle';
import { ChevronDownIcon } from '@/components/common/SharedIcons';
import { ArrowCircleIcon, CardWalletIcon } from '@/components/planner/icons';
import { Colors, FontFamily } from '@/constants/theme';
import { usePersistedState } from '@/hooks/usePersistedState';

const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

const COLS = [
  { key: 'idx', label: '', left: 163, width: 57 },
  { key: 'date', label: '날짜', left: 220, width: 180 },
  { key: 'time', label: '시간', left: 400, width: 133 },
  { key: 'place', label: '장소', left: 533, width: 179 },
  { key: 'amount', label: '금액', left: 712, width: 178 },
  { key: 'memo', label: '메모', left: 890, width: 205 },
  { key: 'add', label: '+', left: 1095, width: 129 },
];

type DataRow = { idx: string; date?: string; time?: string; place: string; amount: string; memo: string };

const INITIAL_ROWS: DataRow[] = [
  { idx: '1', date: '2026.07.11(토)', time: '09:00 - 12:00', place: '', amount: '', memo: '' },
  { idx: '2', time: '09:00 - 12:00', place: '', amount: '', memo: '' },
  { idx: '3', time: '09:00 - 12:00', place: '', amount: '', memo: '' },
  { idx: '4', time: '09:00 - 12:00', place: '', amount: '', memo: '' },
  { idx: '5', time: '09:00 - 12:00', place: '', amount: '', memo: '' },
  { idx: '6', date: '2026.07.12(일)', time: '09:00 - 12:00', place: '', amount: '', memo: '' },
  { idx: '7', place: '', amount: '', memo: '' },
];

const TABLE_TOP = 262;
const HEADER_ROW_H = 30;
const ROW_H = 51;
const TABLE_LEFT = 163;
const TABLE_WIDTH = 1061;

export default function DataScreen() {
  // 실제 저장 API가 생기기 전까지는 브라우저 로컬에 저장 — 새로고침/다른 페이지 이동해도 유지됨
  const [rows, setRows] = usePersistedState<DataRow[]>('planner-data-도쿄여행', INITIAL_ROWS);

  const updateCell = (idx: string, field: 'date' | 'time' | 'place' | 'amount' | 'memo', value: string) => {
    setRows((prev) => prev.map((r) => (r.idx === idx ? { ...r, [field]: value } : r)));
  };

  const addRow = () => {
    setRows((prev) => [...prev, { idx: String(prev.length + 1), place: '', amount: '', memo: '' }]);
  };

  return (
    <AppShell activeRoute="/planner/data" contentWidth={1343} contentHeight={1027}>
      <PlannerTripHeader left={0} top={0} title="도쿄 여행" dateRange="2026.07.11 - 2026.07.15" />

      <Pressable style={c(163, 199, 32, 32)}>
        <ArrowCircleIcon size={32} />
      </Pressable>

      <PlannerViewToggle left={0} top={0} localTop={222} />

      {/* Table */}
      <View style={[c(TABLE_LEFT, TABLE_TOP, TABLE_WIDTH, HEADER_ROW_H), styles.headerRow]}>
        {COLS.map((col) => (
          <Text key={col.key} style={[c(col.left - TABLE_LEFT, 6, col.width, 20), styles.headerLabel]}>
            {col.label}
          </Text>
        ))}
      </View>

      {rows.map((row, i) => {
        const rowTop = TABLE_TOP + HEADER_ROW_H + i * ROW_H;
        return (
          <View key={row.idx}>
            <View style={[c(TABLE_LEFT, rowTop, TABLE_WIDTH, ROW_H), styles.dataRow]} />
            <Text style={[c(163, rowTop + 16, 57, 20), styles.cellIndex]}>{row.idx}</Text>
            <TextInput
              value={row.date ?? ''}
              onChangeText={(v) => updateCell(row.idx, 'date', v)}
              placeholder="날짜"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(240, rowTop + 15, 160, 22), styles.cellInput]}
            />
            <TextInput
              value={row.time ?? ''}
              onChangeText={(v) => updateCell(row.idx, 'time', v)}
              placeholder="시간"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(420, rowTop + 15, 133, 22), styles.cellInput]}
            />
            <TextInput
              value={row.place}
              onChangeText={(v) => updateCell(row.idx, 'place', v)}
              placeholder="장소"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(543, rowTop + 15, 159, 22), styles.cellInput]}
            />
            <TextInput
              value={row.amount}
              onChangeText={(v) => updateCell(row.idx, 'amount', v)}
              placeholder="금액"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(722, rowTop + 15, 158, 22), styles.cellInput]}
            />
            <TextInput
              value={row.memo}
              onChangeText={(v) => updateCell(row.idx, 'memo', v)}
              placeholder="메모"
              placeholderTextColor={Colors.primaryMuted}
              autoComplete="off"
              style={[c(900, rowTop + 15, 185, 22), styles.cellInput]}
            />
          </View>
        );
      })}

      <Pressable
        style={[c(TABLE_LEFT, TABLE_TOP + HEADER_ROW_H + rows.length * ROW_H, TABLE_WIDTH, 42), styles.addRow]}
        onPress={addRow}
      >
        <Text style={[c(180, TABLE_TOP + HEADER_ROW_H + rows.length * ROW_H + 11, 30, 20), styles.plus]}>+</Text>
      </Pressable>

      {/* Column dividers */}
      {COLS.slice(1).map((col) => (
        <View
          key={`div-${col.key}`}
          style={[
            c(col.left, TABLE_TOP, 1, HEADER_ROW_H + rows.length * ROW_H),
            { backgroundColor: Colors.primaryMuted },
          ]}
        />
      ))}

      {/* Budget summary box */}
      <View style={[c(163, 830, 1061, 105), styles.budgetBox]}>
        <View style={c(200, 15, 40, 34)}>
          <CardWalletIcon size={36} />
        </View>
        <Text style={[c(258, 22, 350, 24), styles.budgetTitle]}>총 여행 예산 : ₩ 1,586,000</Text>

        <View style={[c(258, 61, 320, 10), styles.progressTrack]}>
          <View style={[styles.progressFill, { width: '60%' }]} />
          <Text style={styles.progressLabel}>60%</Text>
        </View>
        <Text style={[c(258, 83, 250, 20), styles.balanceText]}>잔액 : ₩ 678,000</Text>

        <Text style={[c(632, 22, 400, 24), styles.budgetTitle]}>고정 지출(비행기&숙소) : ₩ 908,000</Text>
        <View style={[c(632, 57, 400, 24), { flexDirection: 'row', alignItems: 'center' }]}>
          <Text style={styles.budgetTitle}>일별 예상 지출 </Text>
          <ChevronDownIcon size={9} />
          <Text style={styles.budgetTitle}> : ¥ 7,600</Text>
        </View>
      </View>
    </AppShell>
  );
}

const styles = {
  headerRow: {
    backgroundColor: '#EAF2FF',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  headerLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
    textAlign: 'center' as const,
  },
  dataRow: {
    borderBottomWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  addRow: {
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  plus: {
    fontFamily: FontFamily.light,
    fontSize: 18,
    color: Colors.primaryMuted,
    textAlign: 'center' as const,
  },
  cellIndex: {
    fontFamily: FontFamily.light,
    fontSize: 14,
    color: Colors.primaryMuted,
    textAlign: 'center' as const,
  },
  cellInput: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    padding: 0,
    outlineStyle: 'none' as any,
  },
  cellText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
  },
  budgetBox: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  budgetTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.primary,
  },
  progressTrack: {
    borderRadius: 5,
    backgroundColor: '#E1E9F5',
    overflow: 'hidden' as const,
    justifyContent: 'center' as const,
  },
  progressFill: {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  progressLabel: {
    position: 'absolute' as const,
    alignSelf: 'center' as const,
    fontFamily: FontFamily.medium,
    fontSize: 9,
    color: Colors.white,
  },
  balanceText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
};
