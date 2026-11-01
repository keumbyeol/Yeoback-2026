import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Colors, FontFamily } from '@/constants/theme';

export type PlannerCategory = '숙소' | '식당' | '교통' | '관광' | '기타';
export type DataRow = {
    detailId: number; dayNumber: number; travelOrder: number;
    date: string; time: string; place: string; location: string;
    duration: string; amount: string; currency: string;
    category: PlannerCategory; memo?: string;
};
const CATEGORY_STYLE: Record<PlannerCategory, {
    backgroundColor: string;
    borderColor: string;
    textColor: string;
}> = {
    숙소: {
        backgroundColor: '#EEE9FF',
        borderColor: '#C9BCFF',
        textColor: '#5C45B8',
    },
    식당: {
        backgroundColor: '#FFF0E5',
        borderColor: '#FFD0AD',
        textColor: '#B85F20',
    },
    교통: {
        backgroundColor: '#E7F1FF',
        borderColor: '#B8D6FF',
        textColor: '#2C67A8',
    },
    관광: {
        backgroundColor: '#E7F8EE',
        borderColor: '#B9E6CA',
        textColor: '#2F7D4D',
    },
    기타: {
        backgroundColor: '#F1F3F6',
        borderColor: '#D9DEE6',
        textColor: '#697386',
    },
};

type Props = {
    row: DataRow; globalIndex: number; drag: () => void;
    isActive: boolean; dragging: boolean; dropTarget: boolean; disabled: boolean;
    onWebMouseDown: (detailId: number, event: any) => void;
    onUpdateCell: (detailId: number, field: 'date' | 'time' | 'place' | 'duration' | 'amount', value: string) => void;
    onPersistRow: (detailId: number) => void;
    onCycleCategory: (row: DataRow) => void;
    onRemoveRow: (detailId: number) => void;
};
export default function DataTableRow({ row, globalIndex, drag, isActive, dragging, dropTarget, disabled, onWebMouseDown, onUpdateCell, onPersistRow, onCycleCategory, onRemoveRow }: Props) {
    const categoryStyle = CATEGORY_STYLE[row.category];
    return (<Pressable
                nativeID={`data-schedule-row-${row.detailId}`}
                {...(Platform.OS === 'web' ? { onMouseDownCapture: (event: any) => onWebMouseDown(row.detailId, event) } as any : {})}
                onPressIn={Platform.OS === 'web' ? undefined : drag}
                disabled={disabled}
                style={({ pressed }) => [
                    styles.dataRow,
                    (isActive || dragging) && styles.draggingRowActive,
                    dropTarget && !dragging && styles.draggingRowTarget,
                    pressed && !isActive && styles.draggingRowPressed,
                ]}
              >
                      <Text style={styles.cellIndex}>

                        {globalIndex}

                      </Text>

                      <TextInput value={row.date} onChangeText={(value) => onUpdateCell(row.detailId, 'date', value)} onBlur={() => onPersistRow(row.detailId)} placeholder="날짜" placeholderTextColor={Colors.primaryMuted} autoComplete="off" style={[
                    styles.cellInput,
                    {
                        flex: 1.6,
                    },
                ]}/>

                      <TextInput value={row.time} onChangeText={(value) => onUpdateCell(row.detailId, 'time', value)} onBlur={() => onPersistRow(row.detailId)} placeholder="시간" placeholderTextColor={Colors.primaryMuted} autoComplete="off" style={[
                    styles.cellInput,
                    {
                        flex: 1.2,
                    },
                ]}/>

                      <TextInput value={row.place} onChangeText={(value) => onUpdateCell(row.detailId, 'place', value)} onBlur={() => onPersistRow(row.detailId)} placeholder="장소" placeholderTextColor={Colors.primaryMuted} autoComplete="off" style={[
                    styles.cellInput,
                    {
                        flex: 1.8,
                    },
                ]}/>

                      <TextInput value={row.duration} onChangeText={(value) => onUpdateCell(row.detailId, 'duration', value)} onBlur={() => onPersistRow(row.detailId)} placeholder="소요시간" placeholderTextColor={Colors.primaryMuted} autoComplete="off" style={[
                    styles.cellInput,
                    {
                        flex: 1.3,
                    },
                ]}/>

                      <View style={[
                    styles.amountCell,
                    {
                        flex: 1.5,
                    },
                ]}>

                        <Text style={styles.currencyText}>

                          {row.currency ||
                    '₩'}

                        </Text>

                        <TextInput value={row.amount} onChangeText={(value) => onUpdateCell(row.detailId, 'amount', value)} onBlur={() => onPersistRow(row.detailId)} placeholder="금액" placeholderTextColor={Colors.primaryMuted} autoComplete="off" style={styles.amountInput}/>

                      </View>

                      <View style={[
                    styles.categoryCell,
                    {
                        flex: 1.1,
                    },
                ]}>

                        <Pressable style={[
                    styles.categoryChip,
                    {
                        backgroundColor: categoryStyle.backgroundColor,
                        borderColor: categoryStyle.borderColor,
                    },
                ]} onPress={() => onCycleCategory(row)}>

                          <Text style={[
                    styles.categoryChipText,
                    {
                        color: categoryStyle.textColor,
                    },
                ]}>

                            {row.category}

                          </Text>

                        </Pressable>

                      </View>

                      <View style={styles.addColSpacer}>

                        <Pressable onPress={() => onRemoveRow(row.detailId)} hitSlop={8} style={({ pressed, }) => [
                    styles.deleteButton,
                    pressed &&
                        styles.deleteButtonPressed,
                ]}>

                          <Text style={styles.deleteButtonText}>

                            ×

                          </Text>

                        </Pressable>

                      </View>

                    </Pressable>);
}
const styles = {
    dataRow: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        minHeight: 51,
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 12,
        borderTopWidth: 1,
        borderColor: Colors.primaryMuted,
    },
    draggingRowActive: {
        backgroundColor: '#EAF2FF',
        opacity: 0.96,
        zIndex: 100,
        elevation: 100,
        transform: [{ scale: 1.01 }],
        cursor: 'grabbing' as any,
    },
    draggingRowTarget: { backgroundColor: '#DCEBFF', borderTopWidth: 2, borderTopColor: Colors.primary },
    draggingRowPressed: {
        cursor: 'grab' as any,
    },
    cellIndex: {
        width: 30,
        fontFamily: FontFamily.light,
        fontSize: 14,
        color: Colors.primaryMuted,
        textAlign: 'center' as const,
    },
    cellInput: {
        minWidth: 0,
        fontFamily: FontFamily.regular,
        fontSize: 14,
        color: '#1F2937',
        padding: 0,
        textAlign: 'center' as const,
        outlineStyle: 'none' as any,
    },
    amountCell: {
        minWidth: 0,
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        gap: 6,
    },
    currencyText: {
        width: 14,
        fontFamily: FontFamily.regular,
        fontSize: 13,
        color: Colors.primaryMuted,
        textAlign: 'left' as const,
    },
    amountInput: {
        width: 72,
        fontFamily: FontFamily.regular,
        fontSize: 14,
        color: '#1F2937',
        padding: 0,
        textAlign: 'right' as const,
        outlineStyle: 'none' as any,
    },
    categoryCell: {
        alignItems: 'center' as const,
    },
    categoryChip: {
        minWidth: 58,
        height: 26,
        paddingHorizontal: 12,
        borderRadius: 13,
        borderWidth: 1,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
    },
    categoryChipText: {
        fontFamily: FontFamily.medium,
        fontSize: 12,
    },
    addColSpacer: {
        width: 40,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
    },
    deleteButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
    },
    deleteButtonPressed: {
        backgroundColor: '#FDECEC',
    },
    deleteButtonText: {
        fontFamily: FontFamily.regular,
        fontSize: 18,
        color: Colors.primaryMuted,
        lineHeight: 20,
    },
};
