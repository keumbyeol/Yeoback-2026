import { useLocalSearchParams } from 'expo-router';
import { ScheduleSwitcher } from '@/features/planner/schedule/components/ScheduleSwitcher';
import { useEffect, useMemo, useRef, useState, } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View, type NativeTouchEvent, useWindowDimensions, } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DraggableFlatList, { type RenderItemParams, } from 'react-native-draggable-flatlist';
import { AppShell } from '@/common/components/layout/AppShell';
import { ListButton } from '@/features/planner/tool/components/ListButton';
import { PlaceSearchModal } from '@/features/planner/schedule/modals/PlaceSearchModal';
import { WishlistPanel } from '@/features/planner/schedule/components/WishlistPanel';
import { AnimatedSidePanel } from '@/common/components/AnimatedSidePanel';
import { MapPlacePanel } from '@/features/planner/map/components/MapPlacePanel';
import { TimelineCard, type TimelineTag, } from '@/features/planner/schedule/components/TimelineCard';
import { TripSummarySidebar, type DayDropLayout, } from '@/features/planner/schedule/components/TripSummarySidebar';
import { Colors, } from '@/constants/theme';
import { addDetail, deleteDetail, getPlanner, updateDetail, uploadPlannerImage, uploadPlannerImageFile, type PlannerDetail, type PlannerWithDetails, } from '@/api/planner';
import { useActivePlannerId } from '@/features/planner/hooks/useActivePlanner';
import { addPlannerChangeListener, } from '@/services/websocket';
import { subscribePlannerAiApplied } from '@/api/plannerAiChat';
import type { SearchResult, } from '@/api/search';
import type { WishItem, } from '@/api/wishlist';
const TAGS: TimelineTag[] = [
    '교통',
    '식당',
    '숙소',
    '관광',
    '기타',
];
const WEEKDAYS = [
    '일',
    '월',
    '화',
    '수',
    '목',
    '금',
    '토',
];
const TAG_BY_PLACE_TYPE: Record<string, TimelineTag | undefined> = {
    PLACE: '관광',
    RESTAURANT: '식당',
    ACCOMMODATION: '숙소',
};
const ITEM_HEIGHT = 90;
const MOBILE_DROP_PADDING = 12;
// =============================================================================
// Helper
// =============================================================================
function parseIsoDate(iso: string) {
    const [y, m, d,] = iso
        .split('-')
        .map(Number);
    return new Date(y, (m ?? 1) - 1, d ?? 1);
}
const dot = (iso?: string | null) => iso
    ? iso.replaceAll('-', '.')
    : '';
type DayEntry = {
    date: string;
    label: string;
};
function buildDays(startDate: string | null, endDate: string | null): DayEntry[] {
    if (!startDate ||
        !endDate) {
        return [
            {
                date: '',
                label: '1일차',
            },
        ];
    }
    const start = parseIsoDate(startDate);
    const end = parseIsoDate(endDate);
    const days: DayEntry[] = [];
    for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        days.push({
            date: `${mm}.${dd}(${WEEKDAYS[d.getDay()]})`,
            label: `${days.length + 1}일차`,
        });
    }
    return days.length >
        0
        ? days
        : [
            {
                date: '',
                label: '1일차',
            },
        ];
}
function parseAmount(price?: string | null) {
    if (!price) {
        return 0;
    }
    const num = Number(price.replace(/[^0-9.-]/g, ''));
    return Number.isFinite(num)
        ? num
        : 0;
}
// =============================================================================
// Screen
// =============================================================================
export default function TimelineScreen() {
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const isMobile = screenWidth < 768;
    const isCompact = screenWidth < 1100;
    const [activePlannerId, setActivePlannerId, plannerIdReady] = useActivePlannerId();
    const { plannerId: routePlannerId } = useLocalSearchParams<{ plannerId?: string | string[] }>();
    const requestedPlannerId = Array.isArray(routePlannerId) ? routePlannerId[0] : routePlannerId;
    const parsedPlannerId = requestedPlannerId ? Number(requestedPlannerId) : null;
    const routeId = parsedPlannerId && Number.isSafeInteger(parsedPlannerId) && parsedPlannerId > 0
        ? parsedPlannerId
        : null;
    const plannerId = routeId ?? activePlannerId;

    useEffect(() => {
        if (plannerIdReady && routeId !== null && routeId !== activePlannerId) {
            setActivePlannerId(routeId);
        }
    }, [plannerIdReady, routeId, activePlannerId, setActivePlannerId]);
    const [planner, setPlanner,] = useState<PlannerWithDetails | null>(null);
    const [loading, setLoading,] = useState(true);
    const [loadError, setLoadError,] = useState('');
    // ===========================================================================
    // Side panel
    // ===========================================================================
    const [sidePanel, setSidePanel,] = useState<'wishlist' | 'map' | null>(null);
    const [renderedSidePanel, setRenderedSidePanel] = useState<'wishlist' | 'map' | null>(null);
    useEffect(() => {
        if (sidePanel !== null) {
            setRenderedSidePanel(sidePanel);
        }
    }, [sidePanel]);
    // ===========================================================================
    // Drag 상태
    // ===========================================================================
    const [draggingDetailId, setDraggingDetailId,] = useState<number | null>(null);
    const [dropTargetDay, setDropTargetDay,] = useState<number | null>(null);
    const dropTargetDayRef = useRef<number | null>(null);
    // 마지막 포인터 위치를 보관해 드래그 종료 시에도 날짜를 판정한다.
    const lastPointerRef = useRef<{
        x: number;
        y: number;
    } | null>(null);
    const draggedDetailRef = useRef<PlannerDetail | null>(null);
    const dayDropLayoutsRef = useRef<Record<number, DayDropLayout>>({});
    const handleDropTargetChange = (dayIndex: number | null) => {
        dropTargetDayRef.current =
            dayIndex;
        setDropTargetDay(dayIndex);
    };
    const handleDayMeasured = (index: number, layout: DayDropLayout) => {
        dayDropLayoutsRef.current[index] =
            layout;
    };
    const handleNativeDragMove = (pageX: number, pageY: number) => {
        if (draggedDetailRef.current ==
            null) {
            return;
        }
        lastPointerRef.current = { x: pageX, y: pageY };
        let nextTarget: number | null = null;
        const entries = Object.entries(dayDropLayoutsRef.current);
        for (const [indexString, layout,] of entries) {
            const index = Number(indexString);
            const minX = layout.x -
                MOBILE_DROP_PADDING;
            const maxX = layout.x +
                layout.width +
                MOBILE_DROP_PADDING;
            const minY = layout.y -
                MOBILE_DROP_PADDING;
            const maxY = layout.y +
                layout.height +
                MOBILE_DROP_PADDING;
            const inside = pageX >=
                minX &&
                pageX <=
                    maxX &&
                pageY >=
                    minY &&
                pageY <=
                    maxY;
            if (inside) {
                nextTarget =
                    index;
                break;
            }
        }
        if (dropTargetDayRef.current !==
            nextTarget) {
            handleDropTargetChange(nextTarget);
        }
    };
    const handleNativeTouchMove = (event: NativeTouchEvent) => {
        if (Platform.OS ===
            'web') {
            return;
        }
        handleNativeDragMove(event.pageX, event.pageY);
    };
    // ===========================================================================
    // WEB 날짜 드롭 좌표 추적
    // ===========================================================================
    useEffect(() => {
        if (Platform.OS !==
            'web' ||
            draggingDetailId ===
                null) {
            return;
        }
        const handleWebPointerMove = (event: PointerEvent) => {
            handleNativeDragMove(event.clientX, event.clientY);
        };
        const handleWebMouseMove = (event: MouseEvent) => {
            handleNativeDragMove(event.clientX, event.clientY);
        };
        window.addEventListener('pointermove', handleWebPointerMove, true);
        window.addEventListener('mousemove', handleWebMouseMove, true);
        return () => {
            window.removeEventListener('pointermove', handleWebPointerMove, true);
            window.removeEventListener('mousemove', handleWebMouseMove, true);
        };
    }, [
        draggingDetailId,
    ]);
    const clearDragState = () => {
        lastPointerRef.current = null;
        draggedDetailRef.current =
            null;
        dropTargetDayRef.current =
            null;
        setDraggingDetailId(null);
        setDropTargetDay(null);
    };
    // ===========================================================================
    // Planner 조회
    // ===========================================================================
    const loadPlanner = async () => {
        if (!plannerId) {
            return;
        }
        try {
            const data = await getPlanner(plannerId);
            setPlanner(data);
            setLoadError('');
        }
        catch (error) {
            console.error('🔥 getPlanner 실패:', error);
            setLoadError('여행 정보를 불러오지 못했어요.');
        }
    };
    // AI 챗봇에서 승인한 일정 변경을 Timeline에 즉시 반영합니다.
    useEffect(() => {
        if (!plannerIdReady || !plannerId) return;
        return subscribePlannerAiApplied((changedPlannerId) => {
            if (changedPlannerId === plannerId) {
                void loadPlanner();
            }
        });
    }, [plannerId, plannerIdReady]);

    // ===========================================================================
    // 실시간 Timeline 동기화
    // ===========================================================================
    useEffect(() => {
        if (!plannerIdReady ||
            !plannerId) {
            return;
        }
        console.log('[Timeline] planner change listener 등록:', plannerId);
        const unsubscribe = addPlannerChangeListener(plannerId, (event) => {
            console.log('[Timeline] 실시간 변경 수신:', event);
            if (event.type !==
                'DETAIL_CHANGED') {
                return;
            }
            console.log('[Timeline] DETAIL_CHANGED → 플래너 다시 조회');
            void loadPlanner();
        });
        return () => {
            console.log('[Timeline] planner change listener 해제:', plannerId);
            unsubscribe();
        };
    }, [
        plannerId,
        plannerIdReady,
    ]);
    useEffect(() => {
        if (!plannerIdReady) {
            return;
        }
        let cancelled = false;
        (async () => {
            if (!plannerId) {
                if (!cancelled) {
                    setPlanner(null);
                    setLoading(false);
                }
                return;
            }
            setLoading(true);
            setLoadError('');
            try {
                const data = await getPlanner(plannerId);
                if (!cancelled) {
                    setPlanner(data);
                }
            }
            catch (error) {
                console.error('🔥 getPlanner 실패:', error);
                if (!cancelled) {
                    setPlanner(null);
                    setLoadError('여행 정보를 불러오지 못했어요.');
                }
            }
            finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        })();
        return () => {
            cancelled =
                true;
        };
    }, [
        plannerId,
        plannerIdReady,
    ]);
    // ===========================================================================
    // 날짜
    // ===========================================================================
    const days = useMemo(() => planner
        ? buildDays(planner.startDate, planner.endDate)
        : [], [
        planner,
    ]);
    const [selectedDay, setSelectedDay,] = useState(0);
    useEffect(() => {
        setSelectedDay(0);
        setSidePanel(null);
    }, [
        plannerId,
    ]);
    useEffect(() => {
        if (selectedDay >
            days.length - 1) {
            setSelectedDay(Math.max(0, days.length - 1));
        }
    }, [
        days.length,
        selectedDay,
    ]);
    // ===========================================================================
    // 일정
    // ===========================================================================
    const scheduleByDay = useMemo(() => {
        const map: Record<number, PlannerDetail[]> = {};
        for (const detail of planner?.details ??
            []) {
            const dayIndex = detail.dayNumber -
                1;
            if (!map[dayIndex]) {
                map[dayIndex] = [];
            }
            map[dayIndex].push(detail);
        }
        for (const key of Object.keys(map)) {
            map[Number(key)].sort((a, b) => a.travelOrder -
                b.travelOrder);
        }
        return map;
    }, [
        planner,
    ]);
    const currentSchedule = scheduleByDay[selectedDay] ?? [];
    const daySummaries = useMemo(() => days.map((day, index) => ({
        ...day,
        summary: scheduleByDay[index]?.[0]
            ?.placeName ??
            undefined,
    })), [
        days,
        scheduleByDay,
    ]);
    // ===========================================================================
    // 예상 지출
    // ===========================================================================
    const expenseTotals = useMemo(() => {
        const totals: Record<string, number> = {};
        for (const item of currentSchedule) {
            const currency = item.currency?.trim() ||
                '₩';
            totals[currency] =
                (totals[currency] ??
                    0) +
                    parseAmount(item.price);
        }
        return totals;
    }, [
        currentSchedule,
    ]);
    // ===========================================================================
    // Form
    // ===========================================================================
    const [editingIndex, setEditingIndex,] = useState<number | null>(null);
    const [form, setForm,] = useState<{
        title: string;
        location: string;
        duration: string;
        time: string;
        price: string;
        tag?: TimelineTag;
    }>({
        title: '',
        location: '',
        duration: '',
        time: '',
        price: '',
        tag: undefined,
    });
    const [saving, setSaving,] = useState(false);
    // ===========================================================================
    // 검색/DB 장소 수정 여부
    // placeId가 있는 일정은 검색해서 추가한 장소이므로
    // 장소 원본 정보인 제목/장소는 수정하지 못하게 잠근다.
    // ===========================================================================
    const editingItem = editingIndex !== null &&
        editingIndex !== -1
        ? currentSchedule[editingIndex]
        : null;
    const isDatabasePlace = editingItem?.placeId != null;
    // ===========================================================================
    // 이미지
    // ===========================================================================
    const [imagePreviewUrl, setImagePreviewUrl,] = useState<string | null>(null);
    const [pendingCustomImageUrl, setPendingCustomImageUrl,] = useState<string | undefined>(undefined);
    const [imageUploading, setImageUploading,] = useState(false);
    const [imageUploadError, setImageUploadError,] = useState('');
    // ===========================================================================
    // 새 일정
    // ===========================================================================
    const openNewItemForm = () => {
        setForm({
            title: '',
            location: '',
            duration: '',
            time: '',
            price: '',
            tag: undefined,
        });
        setImagePreviewUrl(null);
        setPendingCustomImageUrl(undefined);
        setImageUploadError('');
        setEditingIndex(-1);
    };
    // ===========================================================================
    // 일정 수정
    // ===========================================================================
    const openEditItemForm = (index: number) => {
        const item = currentSchedule[index];
        if (!item) {
            return;
        }
        setForm({
            title: item.placeName ??
                '',
            location: item.placeAddress ??
                '',
            duration: item.duration ??
                '',
            time: item.time ??
                '',
            price: item.price ??
                '',
            tag: ((item.customTag as TimelineTag | null | undefined) &&
                [
                    '교통',
                    '식당',
                    '숙소',
                    '관광',
                    '기타',
                ].includes(item.customTag as TimelineTag)
                ? (item.customTag as TimelineTag)
                : undefined) ??
                TAG_BY_PLACE_TYPE[item.placeType ??
                    ''] ??
                '기타',
        });
        setImagePreviewUrl(item.imageUrl ??
            null);
        setPendingCustomImageUrl(undefined);
        setImageUploadError('');
        setEditingIndex(index);
    };
    // ===========================================================================
    // 이미지 선택
    // ===========================================================================
    const pickImage = async () => {
        try {
            setImageUploadError('');
            if (Platform.OS !==
                'web') {
                const permission = await ImagePicker
                    .requestMediaLibraryPermissionsAsync();
                if (!permission.granted) {
                    setImageUploadError('사진 접근 권한이 필요해요.');
                    return;
                }
            }
            const result = await ImagePicker
                .launchImageLibraryAsync({
                mediaTypes: [
                    'images',
                ],
                allowsEditing: false,
                quality: 0.85,
            });
            if (result.canceled ||
                !result.assets ||
                result.assets.length ===
                    0) {
                return;
            }
            const asset = result.assets[0];
            setImageUploading(true);
            let uploaded: {
                imageUrl: string;
            } | undefined;
            if (Platform.OS ===
                'web' &&
                asset.file) {
                uploaded =
                    await uploadPlannerImageFile(asset.file);
            }
            else {
                uploaded =
                    await uploadPlannerImage({
                        uri: asset.uri,
                        name: asset.fileName ??
                            `planner-image-${Date.now()}.jpg`,
                        type: asset.mimeType ??
                            'image/jpeg',
                    });
            }
            if (!uploaded?.imageUrl) {
                throw new Error('업로드된 이미지 URL을 받지 못했습니다.');
            }
            setImagePreviewUrl(uploaded.imageUrl);
            setPendingCustomImageUrl(uploaded.imageUrl);
        }
        catch (error) {
            console.error('🔥 이미지 업로드 실패:', error);
            setImageUploadError('사진 업로드에 실패했어요.');
        }
        finally {
            setImageUploading(false);
        }
    };
    // ===========================================================================
    // 일정 저장
    // ===========================================================================
    const saveForm = async () => {
        if (!form.title.trim() ||
            !plannerId) {
            return;
        }
        if (imageUploading) {
            return;
        }
        try {
            setSaving(true);
            if (editingIndex ===
                -1) {
                const maxOrder = currentSchedule.reduce((max, item) => Math.max(max, item.travelOrder ??
                    0), 0);
                await addDetail(plannerId, {
                    customTitle: form.title.trim(),
                    customLocation: form.location.trim() ||
                        undefined,
                    customTag: form.tag,
                    duration: form.duration.trim() ||
                        undefined,
                    time: form.time.trim() ||
                        undefined,
                    price: form.price.trim() ||
                        undefined,
                    dayNumber: selectedDay +
                        1,
                    travelOrder: maxOrder +
                        1,
                    customImageUrl: pendingCustomImageUrl,
                });
            }
            else if (editingIndex !==
                null) {
                const target = currentSchedule[editingIndex];
                if (target) {
                    await updateDetail(target.detailId, {
                        customTitle: form.title.trim(),
                        customLocation: form.location.trim() ||
                            undefined,
                        customTag: form.tag,
                        duration: form.duration.trim() ||
                            undefined,
                        time: form.time.trim() ||
                            undefined,
                        price: form.price.trim() ||
                            undefined,
                        dayNumber: target.dayNumber,
                        travelOrder: target.travelOrder,
                        customImageUrl: pendingCustomImageUrl,
                    });
                }
            }
            await loadPlanner();
            setEditingIndex(null);
            setImagePreviewUrl(null);
            setPendingCustomImageUrl(undefined);
            setImageUploadError('');
        }
        catch (error) {
            console.error('🔥 일정 저장 실패:', error);
        }
        finally {
            setSaving(false);
        }
    };
    // ===========================================================================
    // 같은 날짜 순서 변경
    // ===========================================================================
    const saveSameDayOrder = async (reorderedItems: PlannerDetail[]) => {
        try {
            await Promise.all(reorderedItems.map((item, index) => updateDetail(item.detailId, {
                dayNumber: selectedDay +
                    1,
                travelOrder: index +
                    1,
            })));
            await loadPlanner();
        }
        catch (error) {
            console.error('🔥 타임라인 순서 저장 실패:', error);
            await loadPlanner();
        }
    };
    // ===========================================================================
    // 다른 날짜로 이동
    // ===========================================================================
    const moveDetailToDay = async (item: PlannerDetail, targetDayIndex: number) => {
        if (!planner) {
            return;
        }
        const sourceDayNumber = item.dayNumber;
        const targetDayNumber = targetDayIndex +
            1;
        if (sourceDayNumber ===
            targetDayNumber) {
            return;
        }
        const sourceItems = planner.details
            .filter((detail) => detail.dayNumber ===
            sourceDayNumber &&
            detail.detailId !==
                item.detailId)
            .sort((a, b) => a.travelOrder -
            b.travelOrder);
        const targetItems = planner.details
            .filter((detail) => detail.dayNumber ===
            targetDayNumber &&
            detail.detailId !==
                item.detailId)
            .sort((a, b) => a.travelOrder -
            b.travelOrder);
        const sourceUpdates = sourceItems.map((detail, index) => ({
            detailId: detail.detailId,
            dayNumber: sourceDayNumber,
            travelOrder: index +
                1,
        }));
        const targetUpdates = targetItems.map((detail, index) => ({
            detailId: detail.detailId,
            dayNumber: targetDayNumber,
            travelOrder: index +
                1,
        }));
        const movedItemUpdate = {
            detailId: item.detailId,
            dayNumber: targetDayNumber,
            travelOrder: targetItems.length +
                1,
        };
        try {
            console.log('🔥 날짜 이동 시작', {
                detailId: item.detailId,
                from: sourceDayNumber,
                to: targetDayNumber,
                platform: Platform.OS,
            });
            await Promise.all([
                ...sourceUpdates.map((update) => updateDetail(update.detailId, {
                    dayNumber: update.dayNumber,
                    travelOrder: update.travelOrder,
                })),
                ...targetUpdates.map((update) => updateDetail(update.detailId, {
                    dayNumber: update.dayNumber,
                    travelOrder: update.travelOrder,
                })),
                updateDetail(movedItemUpdate.detailId, {
                    dayNumber: movedItemUpdate.dayNumber,
                    travelOrder: movedItemUpdate.travelOrder,
                }),
            ]);
            const refreshed = await getPlanner(planner.plannerId);
            setPlanner(refreshed);
            setSelectedDay(targetDayIndex);
            console.log('✅ 날짜 이동 완료', {
                detailId: item.detailId,
                targetDay: targetDayNumber,
            });
        }
        catch (error) {
            console.error('🔥 날짜 이동 저장 실패:', error);
            await loadPlanner();
        }
    };
    // ===========================================================================
    // Drag 종료
    // ===========================================================================
    const handleDragFinished = async (reorderedItems: PlannerDetail[]) => {
        const draggedItem = draggedDetailRef.current;
        const pointer = lastPointerRef.current;
        let targetDay = dropTargetDayRef.current;
        if (pointer) {
            const measuredTarget = Object.entries(dayDropLayoutsRef.current).find(([, layout]) => pointer.x >= layout.x - MOBILE_DROP_PADDING &&
                pointer.x <= layout.x + layout.width + MOBILE_DROP_PADDING &&
                pointer.y >= layout.y - MOBILE_DROP_PADDING &&
                pointer.y <= layout.y + layout.height + MOBILE_DROP_PADDING);
            targetDay = measuredTarget ? Number(measuredTarget[0]) : targetDay;
        }
        console.log('🔥 drag end', {
            draggedDetailId: draggedItem?.detailId,
            sourceDay: draggedItem?.dayNumber,
            targetDayIndex: targetDay,
            selectedDay,
            platform: Platform.OS,
        });
        clearDragState();
        if (draggedItem &&
            targetDay !==
                null &&
            targetDay !==
                selectedDay) {
            await moveDetailToDay(draggedItem, targetDay);
            return;
        }
        await saveSameDayOrder(reorderedItems);
    };
    // ===========================================================================
    // 장소 검색
    // ===========================================================================
    const [pickerOpen, setPickerOpen,] = useState(false);
    const pickPlace = async (item: SearchResult) => {
        if (!plannerId) {
            return;
        }
        const maxOrder = currentSchedule.reduce((max, detail) => Math.max(max, detail.travelOrder ??
            0), 0);
        await addDetail(plannerId, {
            placeType: item.type,
            placeId: item.id,
            customTag: TAG_BY_PLACE_TYPE[item.type] ??
                '기타',
            dayNumber: selectedDay +
                1,
            travelOrder: maxOrder +
                1,
        });
        await loadPlanner();
        setPickerOpen(false);
    };
    // ===========================================================================
    // 찜 장소 현재 날짜에 추가
    // ===========================================================================
    const addWishlistItemToPlanner = async (wish: WishItem) => {
        if (!plannerId) {
            return;
        }
        const maxOrder = currentSchedule.reduce((max, item) => Math.max(max, item.travelOrder ??
            0), 0);
        try {
            await addDetail(plannerId, {
                placeType: wish.placeType,
                placeId: wish.placeId,
                customTag: TAG_BY_PLACE_TYPE[wish.placeType] ??
                    '기타',
                dayNumber: selectedDay +
                    1,
                travelOrder: maxOrder +
                    1,
            });
            await loadPlanner();
        }
        catch (error) {
            console.error('찜 장소 타임라인 추가 실패:', error);
        }
    };
    // ===========================================================================
    // 삭제
    // ===========================================================================
    const deleteItem = async () => {
        if (editingIndex ===
            null ||
            editingIndex ===
                -1) {
            return;
        }
        const target = currentSchedule[editingIndex];
        if (!target) {
            return;
        }
        try {
            setSaving(true);
            await deleteDetail(target.detailId);
            await loadPlanner();
            setEditingIndex(null);
        }
        catch (error) {
            console.error('🔥 일정 삭제 실패:', error);
        }
        finally {
            setSaving(false);
        }
    };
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
        return (<AppShell activeRoute="/planner/schedule/timeline" mode="planner" flexContent>

        <Text className="px-2 py-4 font-pretendard text-[15px] text-text-muted">

          불러오는 중...

        </Text>

      </AppShell>);
    }
    if (loadError ||
        !planner) {
        return (<AppShell activeRoute="/planner/schedule/timeline" mode="planner" flexContent>

        <Text className="px-2 py-4 font-pretendard text-[15px] text-text-muted">

          {loadError ||
                '여행 정보를 찾을 수 없어요.'}

        </Text>

      </AppShell>);
    }
    // ===========================================================================
    // Render
    // ===========================================================================
    return (<AppShell activeRoute="/planner/schedule/timeline" mode="planner" flexContent>

      <View className={isMobile ? "flex-1 min-w-0 flex-col" : "flex-1 min-w-0 flex-row"}>

        {/* ============================================================= */}

        {/* Timeline */}

        {/* ============================================================= */}

        <ScrollView className="min-w-0 flex-1" contentContainerStyle={{ paddingTop: isMobile ? 20 : 32, paddingLeft: isMobile ? 16 : 32, paddingRight: isMobile ? 16 : 32, paddingBottom: 32, gap: 20, minHeight: "100%" }} showsVerticalScrollIndicator={false} scrollEnabled={draggingDetailId ===
            null}>

          <View className="gap-2">

            <Text className="font-nanum text-[30px] text-text" numberOfLines={1}>

              {planner.title}

            </Text>

            <Text className="font-pretendard text-[17px] text-text-secondary">

              {dot(planner.startDate)}

              {' - '}

              {dot(planner.endDate)}

            </Text>

          </View>

          <ScheduleSwitcher />

          <View className={isCompact ? "flex-col items-stretch gap-5" : "flex-row items-start gap-5"} onTouchMove={(event) => {
            if (Platform.OS ===
                'web') {
                return;
            }
            if (draggingDetailId ===
                null) {
                return;
            }
            handleNativeTouchMove(event.nativeEvent);
        }}>

            <TripSummarySidebar days={daySummaries} selectedDay={selectedDay} onSelectDay={setSelectedDay} totalBudget={planner.totalBudget ??
            null} dragActive={draggingDetailId !==
            null} dropTargetDay={dropTargetDay} onDropTargetChange={handleDropTargetChange} onDayMeasured={handleDayMeasured}/>

            <View className="min-w-0 flex-1 gap-5">

              {/* ======================================================= */}

              {/* Top */}

              {/* ======================================================= */}


              <View className="z-50 flex-row flex-wrap items-center justify-between gap-3">

                <View className="min-w-0 shrink flex-row items-center gap-2.5 self-start rounded-[20px] border border-[#001F6114] bg-white px-3.5 py-1.5 shadow-sm">

                  <Text className="shrink font-pretendard-medium text-[14px] text-text" numberOfLines={1}>

                    {daySummaries[selectedDay]?.date ||
            daySummaries[selectedDay]?.label}

                    {daySummaries[selectedDay]?.summary
            ? `   ${daySummaries[selectedDay]?.summary}`
            : ''}

                  </Text>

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

              {/* ======================================================= */}

              {/* Timeline */}

              {/* ======================================================= */}

              <View className="z-0 gap-[26px]">

                {currentSchedule.length ===
            0 && (<Text className="px-2 py-4 font-pretendard text-[15px] text-text-muted">

                    이 날의 일정이 아직 없어요

                  </Text>)}

                {currentSchedule.length >
            0 && (<DraggableFlatList data={currentSchedule} keyExtractor={(item) => String(item.detailId)} scrollEnabled={false} showsVerticalScrollIndicator={false} activationDistance={1} onDragBegin={(index) => {
                const item = currentSchedule[index];
                lastPointerRef.current = null;
                draggedDetailRef.current =
                    item ??
                        null;
                setDraggingDetailId(item?.detailId ??
                    null);
                handleDropTargetChange(null);
            }} onDragEnd={({ data, }) => {
                void handleDragFinished(data);
            }} renderItem={({ item, drag, isActive, getIndex, }: RenderItemParams<PlannerDetail>) => {
                const index = getIndex() ??
                    0;
                return (<View style={[
                        styles.timelineRow,
                        isActive &&
                            styles.timelineRowActive,
                    ]}>

                          <Text className="w-12 text-right font-pretendard text-[12px] text-text-muted">

                            {item.time ??
                        ''}

                          </Text>

                          <View className="w-10 self-stretch items-center">

                            <View className="mt-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-primary"/>

                            {index <
                        currentSchedule.length -
                            1 && (<View className="w-px flex-1 bg-[#8A9AAB]"/>)}

                          </View>

                          <Pressable onPressIn={drag} onTouchMove={(event) => {
                        if (Platform.OS ===
                            'web') {
                            return;
                        }
                        handleNativeTouchMove(event.nativeEvent);
                    }} style={({ pressed, }) => [
                        styles.draggableCardWrap,
                        pressed &&
                            styles.draggableCardPressed,
                        isActive &&
                            styles.draggableCardActive,
                    ]}>

                            <TimelineCard style={styles.timelineCard} height={ITEM_HEIGHT} photoColor={Colors.placeholder} imageUrl={item.imageUrl} tag={((item.customTag as TimelineTag | null | undefined) &&
                        [
                            '교통',
                            '식당',
                            '숙소',
                            '관광',
                            '기타',
                        ].includes(item.customTag as TimelineTag)
                        ? (item.customTag as TimelineTag)
                        : undefined) ??
                        TAG_BY_PLACE_TYPE[item.placeType ??
                            ''] ??
                        '기타'} title={item.placeName ??
                        ''} location={item.placeAddress ??
                        undefined} duration={item.duration ??
                        undefined} price={item.price ??
                        undefined} currency={item.currency ??
                        '₩'} onMorePress={() => openEditItemForm(index)}/>

                          </Pressable>

                        </View>);
            }}/>)}

              </View>

              {/* ======================================================= */}

              {/* Bottom */}

              {/* ======================================================= */}

              <View className="flex-row flex-wrap items-end gap-2.5">

                <Pressable className="h-[33px] items-center justify-center rounded-2xl border border-[#8A9AAB] px-[18px] active:bg-[#EAF2FF]" onPress={openNewItemForm}>

                  <Text className="font-pretendard-light text-[13px] text-text">

                    + 일정 추가

                  </Text>

                </Pressable>

                <Pressable className="h-[33px] items-center justify-center rounded-2xl border border-[#8A9AAB] px-[18px] active:bg-[#EAF2FF]" onPress={() => setPickerOpen(true)}>

                  <Text className="font-pretendard-light text-[13px] text-text">

                    + 장소 검색해서 추가

                  </Text>

                </Pressable>

                <View className="flex-1"/>

                <View className="items-end gap-0.5">

                  <Text className="font-pretendard text-[13px] text-text-muted">

                    예상 지출 금액 :

                  </Text>

                  {Object.keys(expenseTotals).length ===
            0 ? (<Text className="font-pretendard-semibold text-[14px] text-text">

                      ₩ 0

                    </Text>) : (Object.entries(expenseTotals).map(([currency, amount,]) => (<Text key={currency} className="font-pretendard-semibold text-[14px] text-text">

                          {currency}{' '}

                          {amount.toLocaleString()}

                        </Text>)))}

                </View>

              </View>

            </View>

          </View>

        </ScrollView>

        {/* Animated side panel */}
        <AnimatedSidePanel
            visible={sidePanel !== null}
            width={renderedSidePanel === 'map' ? 360 : 320}
            className={isMobile ? 'pb-5' : 'pb-8'}
        >
            {renderedSidePanel === 'wishlist' ? (
                <WishlistPanel
                    onClose={() => setSidePanel(null)}
                    onAddToPlanner={addWishlistItemToPlanner}
                />
            ) : renderedSidePanel === 'map' ? (
                <MapPlacePanel
                    planner={planner}
                    onClose={() => setSidePanel(null)}
                />
            ) : null}
        </AnimatedSidePanel>

      </View>

      {/* ================================================================= */}

      {/* 장소 검색 */}

      {/* ================================================================= */}

      {pickerOpen && (<PlaceSearchModal onClose={() => setPickerOpen(false)} onPick={pickPlace}/>)}

      {/* ================================================================= */}

      {/* 일정 추가 / 수정 */}

      {/* ================================================================= */}

      {editingIndex !==
            null && (<>

          <Pressable className="absolute inset-0 z-[2000] bg-[#001F614D]" onPress={() => setEditingIndex(null)}/>

          <View className="absolute z-[2001] rounded-2xl bg-white p-5 shadow-panel" style={{ width: Math.min(400, Math.max(0, screenWidth - 32)), maxHeight: Math.max(0, screenHeight * 0.88), top: "6%", alignSelf: "center" }}>

            <ScrollView className="grow-0" contentContainerStyle={{ paddingBottom: 2 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

              <Text className="mb-3.5 font-pretendard-semibold text-[17px] text-text">

                {editingIndex ===
                -1
                ? '일정 추가'
                : '일정 수정'}

              </Text>

              {/* 사진 */}

              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                사진

              </Text>

              {imagePreviewUrl ? (<Image source={{
                    uri: imagePreviewUrl,
                }} className="h-[140px] w-full rounded-[10px] bg-[#EEF2F7]" resizeMode="cover"/>) : (<View className="h-[100px] w-full items-center justify-center rounded-[10px] bg-[#EEF2F7]">

                  <Text className="font-pretendard text-[13px] text-text-muted">

                    등록된 사진이 없어요

                  </Text>

                </View>)}

              <Pressable className={`mt-2 h-8 self-start items-center justify-center rounded-2xl border border-[#8A9AAB] bg-white px-3.5 active:bg-[#EAF2FF] ${imageUploading ? "opacity-50" : ""}`} onPress={pickImage} disabled={imageUploading}>

                <Text className="font-pretendard-medium text-[12px] text-text">

                  {imageUploading
                ? '사진 업로드 중...'
                : imagePreviewUrl
                    ? '사진 변경'
                    : '+ 사진 추가'}

                </Text>

              </Pressable>

              {!!imageUploadError && (<Text className="mt-1.5 font-pretendard text-[12px] text-[#C0392B]">

                  {imageUploadError}

                </Text>)}

              {/* 제목 */}

              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                제목

              </Text>

              <TextInput value={form.title} onChangeText={(value) => setForm((current) => ({
                ...current,
                title: value,
            }))} placeholder="예: 해운대 라멘 맛집" placeholderTextColor={Colors.primaryMuted} editable={!isDatabasePlace} className={`h-9 rounded-lg border border-[#8A9AAB] px-2.5 font-pretendard text-[14px] text-text ${isDatabasePlace ? "bg-[#F3F4F6] opacity-65" : ""}`}/>

              {/* 장소 */}

              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                장소

              </Text>

              <TextInput value={form.location} onChangeText={(value) => setForm((current) => ({
                ...current,
                location: value,
            }))} placeholder="예: 부산 해운대구" placeholderTextColor={Colors.primaryMuted} editable={!isDatabasePlace} className={`h-9 rounded-lg border border-[#8A9AAB] px-2.5 font-pretendard text-[14px] text-text ${isDatabasePlace ? "bg-[#F3F4F6] opacity-65" : ""}`}/>

              {/* 시간 */}

              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                시작 시간

              </Text>

              <TextInput value={form.time} onChangeText={(value) => setForm((current) => ({
                ...current,
                time: value,
            }))} placeholder="예: 09:00" placeholderTextColor={Colors.primaryMuted} className="h-9 rounded-lg border border-[#8A9AAB] px-2.5 font-pretendard text-[14px] text-text"/>

              <View className="flex-row gap-2.5">

                <View className="min-w-0 flex-1">

                  <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                    소요 시간

                  </Text>

                  <TextInput value={form.duration} onChangeText={(value) => setForm((current) => ({
                ...current,
                duration: value,
            }))} placeholder="예: 1시간" placeholderTextColor={Colors.primaryMuted} className="h-9 rounded-lg border border-[#8A9AAB] px-2.5 font-pretendard text-[14px] text-text"/>

                </View>

                <View className="min-w-0 flex-1">

                  <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                    가격

                  </Text>

                  <TextInput value={form.price} onChangeText={(value) => setForm((current) => ({
                ...current,
                price: value,
            }))} placeholder="예: 10,000" placeholderTextColor={Colors.primaryMuted} className="h-9 rounded-lg border border-[#8A9AAB] px-2.5 font-pretendard text-[14px] text-text"/>

                </View>

              </View>

              {/* 태그 */}

              <Text className="mb-1 mt-2.5 font-pretendard text-[13px] text-text-muted">

                태그

              </Text>

              <View className="flex-row flex-wrap gap-2">

                {TAGS.map((tag) => (<Pressable key={tag} onPress={() => setForm((current) => ({
                    ...current,
                    tag: current.tag ===
                        tag
                        ? undefined
                        : tag,
                }))} className={`h-7 items-center justify-center rounded-[14px] border px-3 ${form.tag === tag ? "border-primary bg-[#EAF2FF]" : "border-[#8A9AAB]"}`}>

                      <Text className={form.tag === tag ? "font-pretendard-semibold text-[13px] text-text" : "font-pretendard text-[13px] text-text-muted"}>

                        {tag}

                      </Text>

                    </Pressable>))}

              </View>

              {/* Buttons */}

              <View className="mt-4 flex-row gap-2">

                {editingIndex !==
                -1 && (<Pressable className="flex-1 h-[38px] items-center justify-center rounded-lg bg-[#FDECEC]" onPress={deleteItem} disabled={saving ||
                    imageUploading}>

                    <Text className="font-pretendard-medium text-[14px] text-[#C0392B]">

                      삭제

                    </Text>

                  </Pressable>)}

                <Pressable className="flex-1 h-[38px] items-center justify-center rounded-lg bg-[#F0F2F6]" onPress={() => setEditingIndex(null)} disabled={saving}>

                  <Text className="font-pretendard-medium text-[14px] text-text">

                    취소

                  </Text>

                </Pressable>

                <Pressable className={`h-[38px] flex-1 items-center justify-center rounded-lg bg-primary ${saving || imageUploading ? "opacity-50" : ""}`} onPress={saveForm} disabled={saving ||
                imageUploading}>

                  <Text className="font-pretendard-semibold text-[14px] text-white">

                    {saving
                ? '저장 중...'
                : imageUploading
                    ? '사진 업로드 중...'
                    : '저장'}

                  </Text>

                </Pressable>

              </View>

            </ScrollView>

          </View>

        </>)}

    </AppShell>);
}
// Drag interaction styles are intentionally retained unchanged.
const styles = {
    timelineRow: {
        flexDirection: 'row' as const,
        alignItems: 'center' as const,
        minHeight: ITEM_HEIGHT,
        marginBottom: 26,
    },
    timelineRowActive: {
        opacity: 0.96,
    },
    draggableCardWrap: {
        flex: 1,
        minWidth: 0,
        cursor: 'grab' as any,
    },
    draggableCardPressed: {
        opacity: 0.98,
    },
    draggableCardActive: {
        cursor: 'grabbing' as any,
        transform: [{ scale: 1.01 }],
        zIndex: 100,
        elevation: 100,
    },
    timelineCard: {
        flex: 1,
    },
};
