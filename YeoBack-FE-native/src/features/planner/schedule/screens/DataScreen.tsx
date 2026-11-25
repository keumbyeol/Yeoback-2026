import DataTableRow from '@/features/planner/schedule/components/DataTableRow';
import { ScheduleSwitcher } from '@/features/planner/schedule/components/ScheduleSwitcher';
import { AddScheduleButton } from '@/features/planner/schedule/components/AddScheduleButton';
import { PlaceSearchModal } from '@/features/planner/schedule/modals/PlaceSearchModal';
import type { SearchResult } from '@/api/search';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect, } from 'expo-router';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';
import { useCallback, useEffect, useMemo, useRef, useState, } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions, } from 'react-native';
import { AppShell } from '@/common/components/layout/AppShell';
import { AnimatedSidePanel } from '@/common/components/AnimatedSidePanel';
import { ListButton } from '@/features/planner/tool/components/ListButton';
import { MapPlacePanel } from '@/features/planner/map/components/MapPlacePanel';
import { WishlistPanel } from '@/features/planner/schedule/components/WishlistPanel';
import { CardWalletIcon } from '@/features/planner/tool/components/icons';
import { Colors, FontFamily, } from '@/constants/theme';
import { addDetail, deleteDetail, getPlanner, updateDetail, uploadPlannerImage, uploadPlannerImageFile, type PlannerDetail, type PlannerWithDetails, } from '@/api/planner';
import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';
import { addPlannerChangeListener, } from '@/services/websocket';
import { subscribePlannerAiApplied } from '@/api/plannerAiChat';
import type { WishItem, } from '@/api/wishlist';
const TAG_BY_PLACE_TYPE: Record<string, PlannerCategory | undefined> = {
    PLACE: '관광',
    RESTAURANT: '식당',
    ACCOMMODATION: '숙소',
};
const dot = (iso?: string | null) => iso
    ? iso.replaceAll('-', '.')
    : '';
export type PlannerCategory = '숙소' | '식당' | '교통' | '관광' | '기타';
const CATEGORIES: PlannerCategory[] = [
    '숙소',
    '식당',
    '교통',
    '관광',
    '기타',
];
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
const COLS = [
    {
        key: 'date',
        label: '날짜',
        flex: 1.6,
    },
    {
        key: 'time',
        label: '시간',
        flex: 1.2,
    },
    {
        key: 'place',
        label: '장소',
        flex: 1.8,
    },
    {
        key: 'duration',
        label: '소요시간',
        flex: 1.3,
    },
    {
        key: 'amount',
        label: '금액',
        flex: 1.5,
    },
    {
        key: 'category',
        label: '카테고리',
        flex: 1.1,
    },
] as const;
export type DataRow = {
    detailId: number;
    dayNumber: number;
    travelOrder: number;
    date: string;
    time: string;
    place: string;
    location: string;
    duration: string;
    amount: string;
    currency: string;
    category: PlannerCategory;
    memo?: string;
};
type DayButton = {
    dayNumber: number;
    date: string;
    label: string;
};
function parseIsoDate(iso: string) {
    const [year, month, day,] = iso
        .split('-')
        .map(Number);
    return new Date(year, (month ?? 1) - 1, day ?? 1);
}
function formatDateFromDay(startDate: string | null, dayNumber: number) {
    if (!startDate) {
        return `${dayNumber}일차`;
    }
    const date = parseIsoDate(startDate);
    date.setDate(date.getDate() +
        dayNumber -
        1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
}
function formatShortDate(iso: string) {
    const date = parseIsoDate(iso);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}.${day}`;
}
function buildDays(startDate: string | null, endDate: string | null): DayButton[] {
    if (!startDate ||
        !endDate) {
        return [];
    }
    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);
    const result: DayButton[] = [];
    const cursor = new Date(start);
    let dayNumber = 1;
    while (cursor <= end) {
        const year = cursor.getFullYear();
        const month = String(cursor.getMonth() + 1).padStart(2, '0');
        const day = String(cursor.getDate()).padStart(2, '0');
        const iso = `${year}-${month}-${day}`;
        result.push({
            dayNumber,
            date: iso,
            label: `${dayNumber}일차 · ${formatShortDate(iso)}`,
        });
        cursor.setDate(cursor.getDate() +
            1);
        dayNumber +=
            1;
    }
    return result;
}
function dateTextToDayNumber(value: string, startDate: string | null, endDate: string | null) {
    if (!startDate ||
        !endDate) {
        return null;
    }
    const normalized = value
        .trim()
        .replaceAll('.', '-')
        .replaceAll('/', '-');
    const parts = normalized
        .split('-')
        .map(Number);
    let target: Date;
    if (parts.length ===
        3) {
        const [year, month, day,] = parts;
        target =
            new Date(year, month - 1, day);
    }
    else if (parts.length ===
        2) {
        const [month, day,] = parts;
        const start = parseIsoDate(startDate);
        target =
            new Date(start.getFullYear(), month - 1, day);
    }
    else {
        return null;
    }
    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);
    const targetOnly = new Date(target.getFullYear(), target.getMonth(), target.getDate());
    if (targetOnly <
        start ||
        targetOnly >
            end) {
        return null;
    }
    const DAY_MS = 24 *
        60 *
        60 *
        1000;
    return (Math.floor((targetOnly.getTime() -
        start.getTime()) /
        DAY_MS) + 1);
}
function getCategory(detail: PlannerDetail): PlannerCategory {
    if (CATEGORIES.includes(detail.customTag as PlannerCategory)) {
        return detail.customTag as PlannerCategory;
    }
    switch (detail.placeType) {
        case 'ACCOMMODATION':
            return '숙소';
        case 'RESTAURANT':
            return '식당';
        case 'PLACE':
            return '관광';
        default:
            return '기타';
    }
}
function toRow(detail: PlannerDetail, startDate: string | null): DataRow {
    return {
        detailId: detail.detailId,
        dayNumber: detail.dayNumber ??
            1,
        travelOrder: detail.travelOrder ??
            1,
        date: formatDateFromDay(startDate, detail.dayNumber ??
            1),
        time: detail.time ??
            '',
        place: detail.placeName ??
            '',
        location: detail.placeAddress ??
            '',
        duration: detail.duration ??
            '',
        amount: detail.price ??
            '',
        currency: detail.currency ??
            '₩',
        category: getCategory(detail),
        memo: detail.memo ??
            undefined,
    };
}
function parseAmount(value?: string | null) {
    if (!value) {
        return 0;
    }
    const amount = Number(value.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(amount)
        ? amount
        : 0;
}
export default function DataScreen() {
    const { width: windowWidth } = useWindowDimensions();
    const [pickerOpen, setPickerOpen] = useState(false);
    const [newScheduleOpen, setNewScheduleOpen] = useState(false);
    const [scheduleForm, setScheduleForm] = useState({ title: '', location: '', duration: '', time: '', price: '', tag: '' });
    const [scheduleImageUrl, setScheduleImageUrl] = useState<string | null>(null);
    const [imageUploading, setImageUploading] = useState(false);
    const [imageUploadError, setImageUploadError] = useState('');
    const [scheduleSaving, setScheduleSaving] = useState(false);
    const [scheduleError, setScheduleError] = useState('');
    const [plannerId, , plannerIdReady,] = useActivePlannerId();
    const [planner, setPlanner,] = useState<PlannerWithDetails | null>(null);
    const [loading, setLoading,] = useState(true);
    const [loadError, setLoadError,] = useState('');
    // ===========================================================================
    // Side panel
    // ===========================================================================
    const [sidePanel, setSidePanel,] = useState<'wishlist' | 'map' | null>(null);
    const [renderedSidePanel, setRenderedSidePanel] = useState<'wishlist' | 'map' | null>(null);
    useEffect(() => { if (sidePanel)
        setRenderedSidePanel(sidePanel); }, [sidePanel]);
    const [rows, setRows,] = useState<DataRow[]>([]);
    const [draggedDetailId, setDraggedDetailId] = useState<number | null>(null);
    const [hoveredDetailId, setHoveredDetailId] = useState<number | null>(null);
    const webDragRef = useRef<{ sourceId: number; targetId: number; startY: number; moved: boolean } | null>(null);
    const moveRowRef = useRef<(sourceId: number, targetId: number) => Promise<void>>(async () => {});

    // 웹: 셀의 빈 영역/번호에서 시작한 마우스 드래그를 추적합니다.
    // TextInput, 버튼은 기존 편집 및 클릭 기능을 그대로 유지합니다.
    const beginWebRowDrag = (sourceId: number, event: any) => {
        if (Platform.OS !== 'web' || reorderSavingRef.current || event.button !== 0) return;
        const element = event.target as HTMLElement;
        if (element?.closest?.('input, textarea, button, [contenteditable="true"]')) return;
        webDragRef.current = { sourceId, targetId: sourceId, startY: event.clientY, moved: false };
        const findTarget = (y: number) => {
            const source = rowsRef.current.find(row => row.detailId === sourceId);
            if (!source) return sourceId;
            let bestId = sourceId;
            let bestDistance = Infinity;
            for (const row of rowsRef.current) {
                if (row.dayNumber !== source.dayNumber) continue;
                const node = document.getElementById(`data-schedule-row-${row.detailId}`);
                if (!node) continue;
                const rect = node.getBoundingClientRect();
                const distance = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
                if (distance < bestDistance) { bestDistance = distance; bestId = row.detailId; }
            }
            return bestId;
        };
        const onMove = (e: MouseEvent) => {
            const state = webDragRef.current;
            if (!state) return;
            if (!state.moved && Math.abs(e.clientY - state.startY) < 4) return;
            state.moved = true;
            state.targetId = findTarget(e.clientY);
            setDraggedDetailId(state.sourceId);
            setHoveredDetailId(state.targetId);
            e.preventDefault();
        };
        const onUp = () => {
            document.removeEventListener('mousemove', onMove, true);
            document.removeEventListener('mouseup', onUp, true);
            const state = webDragRef.current;
            webDragRef.current = null;
            setDraggedDetailId(null);
            setHoveredDetailId(null);
            if (state?.moved && state.sourceId !== state.targetId) {
                void moveRowRef.current(state.sourceId, state.targetId);
            }
        };
        document.addEventListener('mousemove', onMove, true);
        document.addEventListener('mouseup', onUp, true);
    };

    const [reorderSaving, setReorderSaving] = useState(false);
    const reorderSavingRef = useRef(false);
    const rowsRef = useRef<DataRow[]>([]);
    useEffect(() => { rowsRef.current = rows; }, [rows]);
    // Web에서는 DraggableFlatList의 PanGesture가 TextInput과 충돌할 수 있으므로
    // 실제 DOM 포인터 이벤트로 행 이동을 처리합니다. 클릭만 하면 셀 편집 유지.
    useEffect(() => {
        if (Platform.OS !== 'web') return;
        let active: { sourceId: number; targetId: number; startY: number; moved: boolean } | null = null;
        const down = (event: PointerEvent) => {
            if (event.button !== 0 || reorderSavingRef.current) return;
            const target = event.target as HTMLElement | null;
            if (target?.closest('button, [role="button"]:not([id^="data-schedule-row-"])')) return;
            const node = target?.closest('[id^="data-schedule-row-"]') as HTMLElement | null;
            if (!node) return;
            const sourceId = Number(node.id.replace('data-schedule-row-', ''));
            if (!Number.isFinite(sourceId)) return;
            active = { sourceId, targetId: sourceId, startY: event.clientY, moved: false };
        };
        const move = (event: PointerEvent) => {
            if (!active) return;
            if (!active.moved && Math.abs(event.clientY - active.startY) < 6) return;
            active.moved = true;
            const source = rowsRef.current.find(row => row.detailId === active!.sourceId);
            if (!source) return;
            let bestId = active.sourceId;
            let bestDistance = Infinity;
            for (const row of rowsRef.current) {
                if (row.dayNumber !== source.dayNumber) continue;
                const element = document.getElementById(`data-schedule-row-${row.detailId}`);
                if (!element) continue;
                const rect = element.getBoundingClientRect();
                const distance = event.clientY < rect.top ? rect.top - event.clientY
                    : event.clientY > rect.bottom ? event.clientY - rect.bottom : 0;
                if (distance < bestDistance) { bestDistance = distance; bestId = row.detailId; }
            }
            active.targetId = bestId;
            setDraggedDetailId(active.sourceId);
            setHoveredDetailId(bestId);
            if (event.cancelable) event.preventDefault();
        };
        const up = () => {
            if (!active) return;
            const finished = active;
            active = null;
            setDraggedDetailId(null);
            setHoveredDetailId(null);
            if (finished.moved && finished.sourceId !== finished.targetId) {
                void moveRowRef.current(finished.sourceId, finished.targetId);
            }
        };
        document.addEventListener('pointerdown', down, true);
        document.addEventListener('pointermove', move, true);
        document.addEventListener('pointerup', up, true);
        document.addEventListener('pointercancel', up, true);
        return () => {
            document.removeEventListener('pointerdown', down, true);
            document.removeEventListener('pointermove', move, true);
            document.removeEventListener('pointerup', up, true);
            document.removeEventListener('pointercancel', up, true);
        };
    }, []);

    // null = 전체 보기
    // number = 해당 날짜
    const [selectedDayNumber, setSelectedDayNumber,] = useState<number | null>(null);
    useEffect(() => {
        setSidePanel(null);
    }, [
        plannerId,
    ]);
    // ===========================================================================
    // Planner 조회
    // ===========================================================================
    const loadPlanner = useCallback(async () => {
        if (!plannerId) {
            return;
        }
        try {
            const data = await getPlanner(plannerId);
            const detailRows = [
                ...(data.details ??
                    []),
            ]
                .sort((a, b) => (a.dayNumber ??
                1) -
                (b.dayNumber ??
                    1) ||
                (a.travelOrder ??
                    1) -
                    (b.travelOrder ??
                        1))
                .map((detail) => toRow(detail, data.startDate));
            setPlanner(data);
            setRows(detailRows);
            setLoadError('');
        }
        catch (error) {
            console.error('Data planner 조회 실패:', error);
            setLoadError('여행 정보를 불러오지 못했어요.');
        }
        finally {
            setLoading(false);
        }
    }, [
        plannerId,
    ]);
    // ===========================================================================
    // 실시간 공동 편집
    // Timeline / Note에서 TravelDetail이 변경되면
    // 현재 Data 화면도 즉시 최신 데이터를 다시 조회한다.
    // ===========================================================================
    useEffect(() => {
        if (!plannerIdReady ||
            !plannerId) {
            return;
        }
        const unsubscribe = addPlannerChangeListener(plannerId, (event) => {
            if (event.type !==
                'DETAIL_CHANGED') {
                return;
            }
            if (reorderSavingRef.current) return;
            console.log('[Data] DETAIL_CHANGED 수신', event);
            void loadPlanner();
        });
        return () => {
            unsubscribe();
        };
    }, [
        plannerId,
        plannerIdReady,
        loadPlanner,
    ]);
    // AI 챗봇에서 일정 변경 적용 시 최신 플래너 다시 조회
    useEffect(() => {
        if (!plannerIdReady || !plannerId) return;
        return subscribePlannerAiApplied((changedPlannerId) => {
            if (changedPlannerId === plannerId) {
                void loadPlanner();
            }
        });
    }, [plannerId, plannerIdReady, loadPlanner]);

    // ===========================================================================
    // 화면 Focus 시 최신 데이터 조회
    // ===========================================================================
    useFocusEffect(useCallback(() => {
        if (!plannerIdReady) {
            return;
        }
        let cancelled = false;
        const refresh = async () => {
            if (!plannerId) {
                if (!cancelled) {
                    setPlanner(null);
                    setRows([]);
                    setSelectedDayNumber(null);
                    setLoading(false);
                }
                return;
            }
            if (!cancelled) {
                setLoading(true);
                setLoadError('');
            }
            try {
                const data = await getPlanner(plannerId);
                if (cancelled) {
                    return;
                }
                const detailRows = [
                    ...(data.details ??
                        []),
                ]
                    .sort((a, b) => (a.dayNumber ??
                    1) -
                    (b.dayNumber ??
                        1) ||
                    (a.travelOrder ??
                        1) -
                        (b.travelOrder ??
                            1))
                    .map((detail) => toRow(detail, data.startDate));
                setPlanner(data);
                setRows(detailRows);
                setLoadError('');
                /*

                 * 플래너 자체가 바뀌었을 때는 전체 보기로.

                 * 동일 planner의 timeline 변경 후 재진입은

                 * 기존 선택 탭을 유지해도 괜찮음.

                 */
                setSelectedDayNumber((current) => {
                    if (current ==
                        null) {
                        return null;
                    }
                    const valid = buildDays(data.startDate, data.endDate).some((day) => day.dayNumber ===
                        current);
                    return valid
                        ? current
                        : null;
                });
            }
            catch (error) {
                console.error('Data planner focus 조회 실패:', error);
                if (!cancelled) {
                    setLoadError('여행 정보를 불러오지 못했어요.');
                }
            }
            finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };
        void refresh();
        return () => {
            cancelled =
                true;
        };
    }, [
        plannerId,
        plannerIdReady,
    ]));
    // ===========================================================================
    // 날짜
    // ===========================================================================
    const days = useMemo(() => buildDays(planner?.startDate ??
        null, planner?.endDate ??
        null), [
        planner?.startDate,
        planner?.endDate,
    ]);
    const visibleRows = useMemo(() => {
        if (selectedDayNumber ==
            null) {
            return rows;
        }
        return rows.filter((row) => row.dayNumber ===
            selectedDayNumber);
    }, [
        rows,
        selectedDayNumber,
    ]);
    // ===========================================================================
    // 일정 행 드래그 정렬: 같은 날짜 안에서만 이동하며 날짜는 변경하지 않음
    // ===========================================================================
    const moveRow = async (sourceId: number, targetId: number) => {
        if (sourceId === targetId || reorderSavingRef.current) return;
        const currentRows = rowsRef.current;
        const source = currentRows.find(row => row.detailId === sourceId);
        const target = currentRows.find(row => row.detailId === targetId);
        if (!source || !target || source.dayNumber !== target.dayNumber) return;

        const sameDay = currentRows.filter(row => row.dayNumber === source.dayNumber);
        const from = sameDay.findIndex(row => row.detailId === sourceId);
        const to = sameDay.findIndex(row => row.detailId === targetId);
        if (from < 0 || to < 0 || from === to) return;

        const reordered = [...sameDay];
        const [moved] = reordered.splice(from, 1);
        reordered.splice(to, 0, moved);
        const updatedDay = reordered.map((row, index) => ({ ...row, travelOrder: index + 1 }));
        const updatedById = new Map(updatedDay.map(row => [row.detailId, row]));
        const optimistic = currentRows.map(row => updatedById.get(row.detailId) ?? row)
            .sort((a, b) => a.dayNumber - b.dayNumber || a.travelOrder - b.travelOrder);
        rowsRef.current = optimistic;
        setRows(optimistic);
        reorderSavingRef.current = true;
        setReorderSaving(true);
        try {
            // 서버의 TravelDetail 순서를 업데이트하고 다른 템플릿에서 다시 읽도록 함.
            for (const row of updatedDay) {
                const previous = sameDay.find(item => item.detailId === row.detailId);
                if (previous?.travelOrder === row.travelOrder) continue;
                await updateDetail(row.detailId, {
                    dayNumber: row.dayNumber,
                    travelOrder: row.travelOrder,
                });
            }
        } catch (error) {
            console.error('Data 일정 순서 변경 실패:', error);
        } finally {
            try { await loadPlanner(); } finally {
                reorderSavingRef.current = false;
                setReorderSaving(false);
            }
        }
    };

    moveRowRef.current = moveRow;

    // Timeline과 같은 DraggableFlatList의 드래그 종료 처리.
    // 전체 보기에서도 날짜 경계를 넘는 이동은 허용하지 않습니다.
    const handleRowDragEnd = async (reordered: DataRow[]) => {
        setDraggedDetailId(null);
        const previous = visibleRows;
        const previousDaySequence = previous.map(row => row.dayNumber);
        const nextDaySequence = reordered.map(row => row.dayNumber);
        if (previousDaySequence.some((day, index) => day !== nextDaySequence[index])) {
            return;
        }
        const changedDays = [...new Set(reordered.map(row => row.dayNumber))];
        const nextOrders = new Map<number, number>();
        for (const day of changedDays) {
            reordered.filter(row => row.dayNumber === day)
                .forEach((row, index) => nextOrders.set(row.detailId, index + 1));
        }
        const changed = reordered.filter(row => nextOrders.get(row.detailId) !== row.travelOrder);
        if (changed.length === 0 || reorderSavingRef.current) return;
        const updated = rowsRef.current.map(row => {
            const order = nextOrders.get(row.detailId);
            return order == null ? row : { ...row, travelOrder: order };
        }).sort((a, b) => a.dayNumber - b.dayNumber || a.travelOrder - b.travelOrder);
        rowsRef.current = updated;
        setRows(updated);
        reorderSavingRef.current = true;
        setReorderSaving(true);
        try {
            // Timeline과 동일한 API. 날짜는 변경하지 않고 순서만 저장합니다.
            for (const row of changed) {
                await updateDetail(row.detailId, {
                    dayNumber: row.dayNumber,
                    travelOrder: nextOrders.get(row.detailId)!,
                });
            }
        } catch (error) {
            console.error('Data 드래그 순서 저장 실패:', error);
        } finally {
            try { await loadPlanner(); } finally {
                reorderSavingRef.current = false;
                setReorderSaving(false);
            }
        }
    };

    // ===========================================================================
    // 셀 수정
    // ===========================================================================
    const updateCell = (detailId: number, field: 'date' | 'time' | 'place' | 'duration' | 'amount', value: string) => {
        setRows((prev) => prev.map((row) => row.detailId ===
            detailId
            ? {
                ...row,
                [field]: value,
            }
            : row));
    };
    const persistRow = async (detailId: number) => {
        const row = rows.find((item) => item.detailId ===
            detailId);
        if (!row ||
            !planner) {
            return;
        }
        const nextDayNumber = dateTextToDayNumber(row.date, planner.startDate, planner.endDate) ??
            row.dayNumber;
        try {
            await updateDetail(row.detailId, {
                dayNumber: nextDayNumber,
                travelOrder: row.travelOrder,
                customTitle: row.place.trim() ||
                    undefined,
                customLocation: row.location.trim() ||
                    undefined,
                customTag: row.category,
                duration: row.duration.trim() ||
                    undefined,
                time: row.time.trim() ||
                    undefined,
                price: row.amount.trim() ||
                    undefined,
                currency: row.currency ||
                    '₩',
                memo: row.memo,
            });
            await loadPlanner();
        }
        catch (error) {
            console.error('Data row 저장 실패:', error);
        }
    };
    // ===========================================================================
    // 카테고리 변경
    // ===========================================================================
    const cycleCategory = async (row: DataRow) => {
        const currentIndex = CATEGORIES.indexOf(row.category);
        const nextCategory = CATEGORIES[(currentIndex +
            1) %
            CATEGORIES.length];
        setRows((prev) => prev.map((item) => item.detailId ===
            row.detailId
            ? {
                ...item,
                category: nextCategory,
            }
            : item));
        try {
            await updateDetail(row.detailId, {
                dayNumber: row.dayNumber,
                travelOrder: row.travelOrder,
                customTitle: row.place.trim() ||
                    undefined,
                customLocation: row.location.trim() ||
                    undefined,
                customTag: nextCategory,
                duration: row.duration.trim() ||
                    undefined,
                time: row.time.trim() ||
                    undefined,
                price: row.amount.trim() ||
                    undefined,
                currency: row.currency ||
                    '₩',
                memo: row.memo,
            });
            await loadPlanner();
        }
        catch (error) {
            console.error('카테고리 변경 실패:', error);
            await loadPlanner();
        }
    };
    // ===========================================================================
    // 행 추가
    // ===========================================================================
    const addRow = async () => {
        if (!plannerId) {
            return;
        }
        let dayNumber = selectedDayNumber;
        if (dayNumber ==
            null) {
            const lastRow = rows[rows.length -
                1];
            dayNumber =
                lastRow?.dayNumber ??
                    1;
        }
        const sameDayRows = rows.filter((row) => row.dayNumber ===
            dayNumber);
        const nextTravelOrder = sameDayRows.reduce((max, row) => Math.max(max, row.travelOrder), 0) + 1;
        try {
            await addDetail(plannerId, {
                customTitle: '새 일정',
                customTag: '기타',
                currency: '₩',
                dayNumber,
                travelOrder: nextTravelOrder,
            });
            await loadPlanner();
        }
        catch (error) {
            console.error('Data 일정 추가 실패:', error);
        }
    };
  const openNewSchedule = () => {
    setScheduleForm({ title: '', location: '', duration: '', time: '', price: '', tag: '' });
    setScheduleImageUrl(null);
    setImageUploadError('');
    setScheduleError('');
    setNewScheduleOpen(true);
  };

  const refreshAfterAdding = async () => {
    if (!plannerId) return;
    const refreshed = await getPlanner(plannerId);
    await loadPlanner();
  };

  const pickSearchPlace = async (item: SearchResult) => {
    if (!plannerId || !planner) return;
    const targetDayNumber = selectedDayNumber ?? 1;
    const maxOrder = planner.details
      .filter((detail) => detail.dayNumber === targetDayNumber)
      .reduce((max, detail) => Math.max(max, detail.travelOrder ?? 0), 0);
    try {
      await addDetail(plannerId, {
        placeType: item.type,
        placeId: item.id,
        customTag: TAG_BY_PLACE_TYPE[item.type] ?? '기타',
        dayNumber: targetDayNumber,
        travelOrder: maxOrder + 1,
      });
      await refreshAfterAdding();
      setPickerOpen(false);
    } catch (error) {
      console.error('데이터 장소 검색 추가 실패:', error);
      throw error;
    }
  };

  const pickScheduleImage = async () => {
    try {
      setImageUploadError('');
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setImageUploadError('사진 접근 권한이 필요해요.');
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      setImageUploading(true);
      const uploaded = Platform.OS === 'web' && asset.file
        ? await uploadPlannerImageFile(asset.file)
        : await uploadPlannerImage({
            uri: asset.uri,
            name: asset.fileName ?? `planner-image-${Date.now()}.jpg`,
            type: asset.mimeType ?? 'image/jpeg',
          });
      if (!uploaded?.imageUrl) throw new Error('업로드된 이미지 URL이 없습니다.');
      setScheduleImageUrl(uploaded.imageUrl);
    } catch (error) {
      console.error('데이터 일정 이미지 업로드 실패:', error);
      setImageUploadError('사진 업로드에 실패했어요.');
    } finally {
      setImageUploading(false);
    }
  };

  const saveNewSchedule = async () => {
    if (!plannerId || !planner || !scheduleForm.title.trim() || imageUploading || scheduleSaving) return;
    setScheduleSaving(true);
    setScheduleError('');
    try {
      const targetDayNumber = selectedDayNumber ?? 1;
      const maxOrder = planner.details
        .filter((detail) => detail.dayNumber === targetDayNumber)
        .reduce((max, detail) => Math.max(max, detail.travelOrder ?? 0), 0);
      await addDetail(plannerId, {
        customTitle: scheduleForm.title.trim(),
        customLocation: scheduleForm.location.trim() || undefined,
        customTag: (scheduleForm.tag || undefined) as '교통' | '식당' | '숙소' | '관광' | '기타' | undefined,
        duration: scheduleForm.duration.trim() || undefined,
        time: scheduleForm.time.trim() || undefined,
        price: scheduleForm.price.trim() || undefined,
        customImageUrl: scheduleImageUrl ?? undefined,
        dayNumber: targetDayNumber,
        travelOrder: maxOrder + 1,
      });
      await refreshAfterAdding();
      setNewScheduleOpen(false);
    } catch (error) {
      console.error('데이터 일정 추가 실패:', error);
      setScheduleError('일정 추가에 실패했어요. 다시 시도해 주세요.');
    } finally {
      setScheduleSaving(false);
    }
  };


    // ===========================================================================
    // 행 삭제
    // ===========================================================================
    const removeRow = async (detailId: number) => {
        try {
            await deleteDetail(detailId);
            await loadPlanner();
        }
        catch (error) {
            console.error('Data 일정 삭제 실패:', error);
        }
    };
    // ===========================================================================
    // 찜 장소 플래너에 추가
    // 날짜 탭이 선택되어 있으면 해당 일차,
    // 전체 보기 상태면 1일차에 추가
    // ===========================================================================
    const addWishlistItemToPlanner = async (wish: WishItem) => {
        if (!plannerId) {
            return;
        }
        const targetDayNumber = selectedDayNumber ??
            1;
        const maxOrder = rows
            .filter((row) => row.dayNumber ===
            targetDayNumber)
            .reduce((max, row) => Math.max(max, row.travelOrder ??
            0), 0);
        try {
            await addDetail(plannerId, {
                placeType: wish.placeType,
                placeId: wish.placeId,
                customTag: TAG_BY_PLACE_TYPE[wish.placeType] ??
                    '기타',
                dayNumber: targetDayNumber,
                travelOrder: maxOrder +
                    1,
            });
            await loadPlanner();
        }
        catch (error) {
            console.error('찜 장소 Data 추가 실패:', error);
        }
    };
    // ===========================================================================
    // 예산
    // ===========================================================================
    const totalSpent = useMemo(() => rows.reduce((sum, row) => sum +
        parseAmount(row.amount), 0), [
        rows,
    ]);
    const totalBudget = planner?.totalBudget ??
        null;
    const spentRatio = totalBudget &&
        totalBudget > 0
        ? Math.min(1, totalSpent /
            totalBudget)
        : 0;
    // ===========================================================================
    // 방어 화면
    // ===========================================================================
    if (!plannerIdReady) {
        return null;
    }
    if (!plannerId) {
        return null;
    }
    if (loading) {
        return (<AppShell activeRoute="/planner/schedule/data" mode="planner" flexContent>

        <Text style={styles.emptyLabel}>

          불러오는 중...

        </Text>

      </AppShell>);
    }
    if (loadError ||
        !planner) {
        return (<AppShell activeRoute="/planner/schedule/data" mode="planner" flexContent>

        <Text style={styles.emptyLabel}>

          {loadError ||
                '여행 정보를 찾을 수 없어요.'}

        </Text>

      </AppShell>);
    }
    // ===========================================================================
    // Render
    // ===========================================================================
    return (<AppShell activeRoute="/planner/schedule/data" mode="planner" flexContent>

      <View className="flex-1 min-w-0 flex-row gap-4 pr-8">

        <ScrollView className="min-w-0 flex-1" contentContainerStyle={styles.screenScrollContent} showsVerticalScrollIndicator={false}>

        <View className="flex-grow gap-5 p-8">

          <View className="gap-2">

            <Text className="font-nanum text-[30px] text-text" numberOfLines={1}>

              {planner.title}

            </Text>

            <Text className="font-pretendard-regular text-[17px] text-text">

              {dot(planner.startDate)}

              {' - '}

              {dot(planner.endDate)}

            </Text>

          </View>

          <ScheduleSwitcher />

          {/* ============================================================ */}

          {/* Toolbar */}

          {/* ============================================================ */}

          <View style={styles.toolbarRow}>

            <View className="min-w-0 flex-1 flex-row items-center gap-[14px]">

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabsContent} className="min-w-0 flex-1">

                <Pressable onPress={() => setSelectedDayNumber(null)} style={[
            styles.dayButton,
            selectedDayNumber ==
                null &&
                styles.dayButtonActive,
        ]}>

                  <Text style={[
            styles.dayButtonText,
            selectedDayNumber ==
                null &&
                styles.dayButtonTextActive,
        ]}>

                    전체 보기

                  </Text>

                </Pressable>

                {days.map((day) => {
            const active = selectedDayNumber ===
                day.dayNumber;
            return (<Pressable key={day.date} onPress={() => setSelectedDayNumber(day.dayNumber)} style={[
                    styles.dayButton,
                    active &&
                        styles.dayButtonActive,
                ]}>

                        <Text style={[
                    styles.dayButtonText,
                    active &&
                        styles.dayButtonTextActive,
                ]}>

                          {day.label}

                        </Text>

                      </Pressable>);
        })}

              </ScrollView>

            </View>


<ListButton
  plannerId={plannerId}
  activePanel={sidePanel}
  onClosePanel={() => setSidePanel(null)}
  onWishlist={() =>
    setSidePanel((current) =>
      current === 'wishlist' ? null : 'wishlist'
    )
  }
  onMapPlace={() =>
    setSidePanel((current) =>
      current === 'map' ? null : 'map'
    )
  }
  onShare={() => console.log('여행 공유하기')}
/>

          </View>

          <View className="flex-row flex-wrap items-center gap-2.5">
            <AddScheduleButton onAddSchedule={openNewSchedule} onSearchPlace={() => setPickerOpen(true)} />
          </View>

          {/* ============================================================ */}

          {/* Table */}

          {/* ============================================================ */}

          <View style={styles.table}>

            <View style={styles.headerRow}>

              <Text style={styles.headerLabelIdx}/>

              {COLS.map((col) => (<Text key={col.key} style={[
                styles.headerLabel,
                {
                    flex: col.flex,
                },
            ]}>

                    {col.label}

                  </Text>))}

              <View style={styles.addColSpacer}/>

            </View>

            {visibleRows.length ===
            0 ? (<View style={styles.emptyRow}>

                <Text style={styles.emptyRowText}>

                  {selectedDayNumber ==
                null
                ? '등록된 일정이 아직 없어요.'
                : '이 날짜에는 등록된 일정이 없어요.'}

                </Text>

              </View>) : (
              <DraggableFlatList
                data={visibleRows}
                keyExtractor={(item) => String(item.detailId)}
                scrollEnabled={false}
                activationDistance={1}
                onDragBegin={(index) => { if (Platform.OS !== 'web') setDraggedDetailId(visibleRows[index]?.detailId ?? null); }}
                onDragEnd={({ data }) => { if (Platform.OS !== 'web') void handleRowDragEnd(data); }}
                renderItem={({ item: row, drag, isActive }: RenderItemParams<DataRow>) => (
                  <DataTableRow
                    row={row}
                    globalIndex={rows.findIndex((item) => item.detailId === row.detailId) + 1}
                    drag={drag}
                    isActive={isActive}
                    dragging={draggedDetailId === row.detailId}
                    dropTarget={hoveredDetailId === row.detailId}
                    disabled={reorderSaving}
                    onWebMouseDown={() => {}}
                    onUpdateCell={updateCell}
                    onPersistRow={persistRow}
                    onCycleCategory={cycleCategory}
                    onRemoveRow={removeRow}
                  />
                )}
              />
            )}

            <Pressable style={styles.addRow} onPress={addRow}>

              <Text style={styles.plus}>

                +

              </Text>

            </Pressable>

          </View>

          {/* ============================================================ */}

          {/* Budget */}

          {/* ============================================================ */}

          <View style={styles.budgetBox}>

            <CardWalletIcon size={36}/>

            <View style={styles.budgetLeft}>

              <Text style={styles.budgetTitle}>

                총 여행 예산 :{' '}

                {totalBudget !=
            null
            ? `₩ ${totalBudget.toLocaleString()}`
            : '미설정'}

              </Text>

              <View style={styles.progressTrack}>

                <View style={[
            styles.progressFill,
            {
                width: `${Math.round(spentRatio *
                    100)}%`,
            },
        ]}/>

                <Text style={styles.progressLabel}>

                  {Math.round(spentRatio *
            100)}

                  %

                </Text>

              </View>

              <Text style={styles.balanceText}>

                잔액 :{' '}

                {totalBudget !=
            null
            ? `₩ ${(totalBudget -
                totalSpent).toLocaleString()}`
            : '-'}

              </Text>

            </View>

            <Text style={styles.budgetTitle}>

              지출 합계 : ₩{' '}

              {totalSpent.toLocaleString()}

            </Text>

          </View>

          </View>

        </ScrollView>

        <AnimatedSidePanel visible={sidePanel !== null} width={renderedSidePanel === 'map' ? 340 : 320} className="pb-8">
      {renderedSidePanel === 'wishlist' ? (<WishlistPanel onClose={() => setSidePanel(null)} onAddToPlanner={addWishlistItemToPlanner}/>) : renderedSidePanel === 'map' ? (<MapPlacePanel planner={planner} onClose={() => setSidePanel(null)}/>) : null}
    </AnimatedSidePanel>
      </View>

      {pickerOpen && (
        <PlaceSearchModal onClose={() => setPickerOpen(false)} onPick={pickSearchPlace} />
      )}

      {newScheduleOpen && (
        <>
          <Pressable className="absolute inset-0 z-[2000] bg-[#001F614D]" onPress={() => { if (!scheduleSaving) setNewScheduleOpen(false); }} />
          <View className="absolute z-[2001] self-center rounded-2xl bg-white p-5 shadow-panel"
            style={{ width: Math.min(400, Math.max(0, windowWidth - 32)), maxHeight: '88%', top: '6%' }}>
            <ScrollView className="grow-0" contentContainerStyle={{ paddingBottom: 2 }}
              showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text className="mb-3.5 font-pretendard-semibold text-[17px] text-text">일정 추가</Text>
              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">사진</Text>
              {scheduleImageUrl ? (
                <Image source={{ uri: scheduleImageUrl }} className="h-[140px] w-full rounded-[10px] bg-[#EEF2F7]" resizeMode="cover" />
              ) : (
                <View className="h-[100px] w-full items-center justify-center rounded-[10px] bg-[#EEF2F7]">
                  <Text className="font-pretendard text-[13px] text-text-muted">등록된 사진이 없어요</Text>
                </View>
              )}
              <Pressable className={`mt-2 h-8 self-start items-center justify-center rounded-2xl border border-[#8A9AAB] bg-white px-3.5 active:bg-[#EAF2FF] ${imageUploading ? 'opacity-50' : ''}`}
                onPress={pickScheduleImage} disabled={imageUploading}>
                <Text className="font-pretendard-medium text-[12px] text-text">
                  {imageUploading ? '사진 업로드 중...' : scheduleImageUrl ? '사진 변경' : '+ 사진 추가'}
                </Text>
              </Pressable>
              {!!imageUploadError && <Text className="mt-1.5 font-pretendard text-[12px] text-[#C0392B]">{imageUploadError}</Text>}
              {([
                ['title', '제목', '예: 해운대 라멘 맛집'],
                ['location', '장소', '예: 부산 해운대구'],
                ['time', '시작 시간', '예: 09:00'],
                ['duration', '소요 시간', '예: 1시간'],
                ['price', '가격', '예: 10,000'],
              ] as const).map(([key, label, placeholder]) => (
                <View key={key}>
                  <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">{label}</Text>
                  <TextInput value={scheduleForm[key]}
                    onChangeText={(value) => setScheduleForm((current) => ({ ...current, [key]: value }))}
                    placeholder={placeholder} placeholderTextColor={Colors.primaryMuted}
                    className="h-9 rounded-lg border border-[#8A9AAB] px-2.5 font-pretendard text-[14px] text-text" />
                </View>
              ))}
              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">태그</Text>
              <View className="flex-row flex-wrap gap-2">
                {(['교통', '식당', '숙소', '관광', '기타'] as const).map((tag) => (
                  <Pressable key={tag}
                    onPress={() => setScheduleForm((current) => ({ ...current, tag: current.tag === tag ? '' : tag }))}
                    className={`h-7 items-center justify-center rounded-[14px] border px-3 ${scheduleForm.tag === tag ? 'border-primary bg-[#EAF2FF]' : 'border-[#8A9AAB]'}`}>
                    <Text className={scheduleForm.tag === tag ? 'font-pretendard-semibold text-[13px] text-text' : 'font-pretendard text-[13px] text-text-muted'}>{tag}</Text>
                  </Pressable>
                ))}
              </View>
              {!!scheduleError && <Text className="mt-2 font-pretendard text-[12px] text-[#C0392B]">{scheduleError}</Text>}
              <View className="mt-4 flex-row gap-2">
                <Pressable className="h-[38px] flex-1 items-center justify-center rounded-lg bg-[#F0F2F6]"
                  onPress={() => setNewScheduleOpen(false)} disabled={scheduleSaving}>
                  <Text className="font-pretendard-medium text-[14px] text-text">취소</Text>
                </Pressable>
                <Pressable className={`h-[38px] flex-1 items-center justify-center rounded-lg bg-primary ${scheduleSaving || imageUploading ? 'opacity-50' : ''}`}
                  onPress={saveNewSchedule} disabled={scheduleSaving || imageUploading || !scheduleForm.title.trim()}>
                  <Text className="font-pretendard-semibold text-[14px] text-white">
                    {scheduleSaving ? '저장 중...' : imageUploading ? '사진 업로드 중...' : '저장'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </>
      )}
    </AppShell>);
}
const styles = {
    workspace: {
        flex: 1,
        flexDirection: 'row' as const,
        minWidth: 0,
        gap: 16,
        paddingRight: 32,
    },
    screenScroll: {
        flex: 1,
        minWidth: 0,
    },
    sidePanelWrap: {
        flexShrink: 0,
        paddingTop: 32,
        paddingBottom: 40,
    },
    wishlistSidePanelWrap: {
        width: 320,
    },
    mapSidePanelWrap: {
        width: 340,
    },
    screenScrollContent: {
        flexGrow: 1,
        paddingBottom: 40,
    },
    page: {
        flexGrow: 1,
        padding: 32,
        gap: 20,
    },
    headerBlock: {
        gap: 8,
    },
    tripTitle: {
        fontFamily: FontFamily.logo,
        fontSize: 30,
        color: '#1F2937',
    },
    tripDate: {
        fontFamily: FontFamily.regular,
        fontSize: 17,
        color: '#1F2937',
    },
    toolbarRow: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        justifyContent: 'space-between' as const,
        gap: 16,
        zIndex: 2000,
        elevation: 2000,
    },
    toolbarLeft: {
        flex: 1,
        minWidth: 0,
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        gap: 14,
    },
    switcherWrap: {
        position: 'relative' as const,
        zIndex: 2001,
        elevation: 2001,
        flexShrink: 0,
    },
    dayTabsScroll: {
        flex: 1,
        flexGrow: 1,
        minWidth: 0,
    },
    dayTabsContent: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        gap: 10,
        paddingRight: 8,
    },
    dayButton: {
        minHeight: 38,
        paddingHorizontal: 16,
        borderRadius: 19,
        borderWidth: 1,
        borderColor: '#D8E1EF',
        backgroundColor: Colors.white,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
    },
    dayButtonActive: {
        borderColor: Colors.primary,
        backgroundColor: '#EAF2FF',
    },
    dayButtonText: {
        fontFamily: FontFamily.medium,
        fontSize: 13,
        color: Colors.primaryMuted,
    },
    dayButtonTextActive: {
        fontFamily: FontFamily.semiBold,
        color: '#1F2937',
    },
    table: {
        borderWidth: 1,
        borderColor: Colors.primaryMuted,
        borderRadius: 12,
        overflow: 'hidden' as const,
    },
    headerRow: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        height: 30,
        paddingHorizontal: 16,
        gap: 12,
        backgroundColor: '#EAF2FF',
    },
    dragOverRow: {
        backgroundColor: '#EAF2FF',
        borderTopWidth: 2,
        borderTopColor: Colors.primary,
    },
    draggingRow: { opacity: 0.45 },
    headerLabelIdx: {
        width: 30,
    },
    headerLabel: {
        fontFamily: FontFamily.medium,
        fontSize: 14,
        color: '#1F2937',
        textAlign: 'center' as const,
    },
    addColSpacer: {
        width: 40,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
    },
    draggingRowTarget: { backgroundColor: '#DCEBFF', borderTopWidth: 2, borderTopColor: Colors.primary },
    draggingRowActive: {
        backgroundColor: '#EAF2FF',
        opacity: 0.96,
        zIndex: 100,
        elevation: 100,
        transform: [{ scale: 1.01 }],
        cursor: 'grabbing' as any,
    },
    draggingRowPressed: {
        cursor: 'grab' as any,
    },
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
    emptyRow: {
        height: 72,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        borderTopWidth: 1,
        borderColor: Colors.primaryMuted,
    },
    emptyRowText: {
        fontFamily: FontFamily.regular,
        fontSize: 14,
        color: Colors.primaryMuted,
    },
    addRow: {
        height: 42,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        borderTopWidth: 1,
        borderColor: Colors.primaryMuted,
    },
    plus: {
        fontFamily: FontFamily.light,
        fontSize: 18,
        color: Colors.primaryMuted,
        textAlign: 'center' as const,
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
    emptyLabel: {
        fontFamily: FontFamily.regular,
        fontSize: 15,
        color: Colors.primaryMuted,
        padding: 32,
    },
    budgetBox: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        gap: 20,
        padding: 20,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Colors.primary,
        marginBottom: 12,
    },
    budgetLeft: {
        flex: 1,
        gap: 8,
    },
    budgetTitle: {
        fontFamily: FontFamily.semiBold,
        fontSize: 15,
        color: '#1F2937',
    },
    progressTrack: {
        height: 10,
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
