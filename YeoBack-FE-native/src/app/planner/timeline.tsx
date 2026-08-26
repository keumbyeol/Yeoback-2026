import { usePathname, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { FilterIcon, PlusCircleIcon } from '@/components/planner/icons';
import { PlaceSearchModal } from '@/components/planner/PlaceSearchModal';
import { TimelineCard, type TimelineTag } from '@/components/planner/TimelineCard';
import { TripSwitcher } from '@/components/planner/TripSwitcher';
import { Colors, FontFamily } from '@/constants/theme';
import {
  addDetail,
  deleteDetail,
  getMyPlanners,
  getPlanner,
  updateDetail,
  type Planner,
  type PlannerDetail,
  type PlannerWithDetails,
} from '@/lib/api/planner';
import { setActivePlannerIdImmediate, useActivePlannerId } from '@/lib/planner/activePlanner';
import type { SearchResult } from '@/lib/api/search';

const TAGS: TimelineTag[] = ['교통', '식당', '숙소'];
const DAY_TAB_W = 70;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function parseIsoDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** "2026-07-11" -> "2026.07.11" — 날짜가 없는 플래너도 있어서 방어적으로 처리 */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

type DayEntry = { date: string; label: string };

/** 여행 시작일~종료일을 하루 단위로 펼쳐서 "n일차" 탭을 만든다. 날짜가 없으면 최소 1일차만. */
function buildDays(startDate: string | null, endDate: string | null): DayEntry[] {
  if (!startDate || !endDate) return [{ date: '', label: '1일차' }];
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const days: DayEntry[] = [];
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({ date: `${mm}.${dd}(${WEEKDAYS[d.getDay()]})`, label: `${days.length + 1}일차` });
  }
  return days.length > 0 ? days : [{ date: '', label: '1일차' }];
}

const TAG_BY_PLACE_TYPE: Record<string, TimelineTag | undefined> = {
  RESTAURANT: '식당',
  ACCOMMODATION: '숙소',
};

const ITEM_HEIGHT = 90;

/** 타임라인 화면 — 절대좌표+scale 캔버스 대신 진짜 flex로 짜여진 첫 화면(2번 작업 시범).
 * 디자인(색/글자크기/간격)은 원래 화면 그대로 두고, 배치 방식만 flex로 바꿈. */
export default function TimelineScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const [plannerId, , plannerIdReady] = useActivePlannerId();
  const [planner, setPlanner] = useState<PlannerWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [myPlanners, setMyPlanners] = useState<Planner[]>([]);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getMyPlanners();
        if (!cancelled) setMyPlanners(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setMyPlanners([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const switchTrip = async (id: number) => {
    setSwitcherOpen(false);
    await setActivePlannerIdImmediate(id);
    router.replace('/planner/timeline');
  };

  const loadPlanner = async () => {
    if (!plannerId) return;
    try {
      const data = await getPlanner(plannerId);
      setPlanner(data);
      setLoadError('');
    } catch (e) {
      setLoadError('여행 정보를 불러오지 못했어요.');
    }
  };

  // 선택된 여행이 아예 없으면 "여행 추가하기" 모달을 바로 띄움 — 여행기록에서 또 눌러야 하는
  // 번거로움 없이 바로 만들 수 있게. 단, /planner/new(AI추천/직접계획/불러오기 흐름)가 이미
  // 이 화면 위에 모달로 떠 있는 동안엔 절대 다시 밀어넣지 않음 — 그 흐름 도중엔 plannerId가
  // 당연히 아직 null이라, 여기서 계속 끼어들면 진행 중이던 모달(AI 생성 로딩 등)이 뒤로 밀려남
  useEffect(() => {
    if (plannerIdReady && !plannerId && pathname === '/planner/timeline') {
      router.push('/planner/new');
    }
  }, [plannerIdReady, plannerId, pathname, router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!plannerId) {
        setPlanner(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await getPlanner(plannerId);
        if (!cancelled) {
          setPlanner(data);
          setLoadError('');
        }
      } catch (e) {
        if (!cancelled) setLoadError('여행 정보를 불러오지 못했어요.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [plannerId]);

  const days = useMemo(() => (planner ? buildDays(planner.startDate, planner.endDate) : []), [planner]);
  const [selectedDay, setSelectedDay] = useState(0);
  const dayTabsScrollRef = useRef<ScrollView>(null);
  const [dayTabsScrollX, setDayTabsScrollX] = useState(0);

  useEffect(() => {
    (() => {
      if (selectedDay > days.length - 1) setSelectedDay(Math.max(0, days.length - 1));
    })();
  }, [days.length, selectedDay]);

  const scheduleByDay = useMemo(() => {
    const map: Record<number, PlannerDetail[]> = {};
    for (const d of planner?.details ?? []) {
      const dayIndex = d.dayNumber - 1;
      if (!map[dayIndex]) map[dayIndex] = [];
      map[dayIndex].push(d);
    }
    for (const key of Object.keys(map)) {
      map[Number(key)].sort((a, b) => a.travelOrder - b.travelOrder);
    }
    return map;
  }, [planner]);

  const currentSchedule = scheduleByDay[selectedDay] ?? [];

  // 일정 추가/수정 패널
  const [editingIndex, setEditingIndex] = useState<number | null>(null); // null=닫힘, -1=새 일정, 0+=기존 항목 인덱스
  const [form, setForm] = useState<{ title: string; location: string; duration: string; price: string; tag?: TimelineTag }>({
    title: '',
    location: '',
    duration: '',
    price: '',
    tag: undefined,
  });
  const [saving, setSaving] = useState(false);

  const openNewItemForm = () => {
    setForm({ title: '', location: '', duration: '', price: '', tag: undefined });
    setEditingIndex(-1);
  };

  const openEditItemForm = (index: number) => {
    const item = currentSchedule[index];
    if (!item) return;
    setForm({
      title: item.placeName ?? '',
      location: item.placeAddress ?? '',
      duration: item.duration ?? '',
      price: item.price ?? '',
      tag: (item.customTag as TimelineTag | undefined) ?? TAG_BY_PLACE_TYPE[item.placeType ?? ''],
    });
    setEditingIndex(index);
  };

  const saveForm = async () => {
    if (!form.title.trim() || !plannerId) return;
    try {
      setSaving(true);
      const payload = {
        customTitle: form.title.trim(),
        customLocation: form.location.trim() || undefined,
        customTag: form.tag,
        duration: form.duration.trim() || undefined,
        price: form.price.trim() || undefined,
        dayNumber: selectedDay + 1,
        travelOrder: (currentSchedule.length ?? 0) + 1,
      };
      if (editingIndex === -1) {
        await addDetail(plannerId, payload);
      } else if (editingIndex !== null) {
        const target = currentSchedule[editingIndex];
        if (target) {
          await updateDetail(target.detailId, { ...payload, travelOrder: editingIndex + 1 });
        }
      }
      await loadPlanner();
      setEditingIndex(null);
    } finally {
      setSaving(false);
    }
  };

  // DB 장소 검색해서 추가하는 모달 (자유입력 폼과 별개)
  const [pickerOpen, setPickerOpen] = useState(false);

  const pickPlace = async (item: SearchResult) => {
    if (!plannerId) return;
    await addDetail(plannerId, {
      placeType: item.type,
      placeId: item.id,
      dayNumber: selectedDay + 1,
      travelOrder: (currentSchedule.length ?? 0) + 1,
    });
    await loadPlanner();
    setPickerOpen(false);
  };

  const deleteItem = async () => {
    if (editingIndex === null || editingIndex === -1) return;
    const target = currentSchedule[editingIndex];
    if (!target) return;
    try {
      setSaving(true);
      await deleteDetail(target.detailId);
      await loadPlanner();
      setEditingIndex(null);
    } finally {
      setSaving(false);
    }
  };

  const hasMoreDayTabs = days.length > 7;

  if (!plannerId) {
    // "여행 추가하기" 모달로 자동 이동 중 — 그동안은 빈 화면만
    return <AppShell activeRoute="/planner/timeline" flexContent>{null}</AppShell>;
  }

  if (loading) {
    return (
      <AppShell activeRoute="/planner/timeline" flexContent>
        <Text style={styles.emptyLabel}>불러오는 중...</Text>
      </AppShell>
    );
  }

  if (loadError || !planner) {
    return (
      <AppShell activeRoute="/planner/timeline" flexContent>
        <Text style={styles.emptyLabel}>{loadError || '여행 정보를 찾을 수 없어요.'}</Text>
      </AppShell>
    );
  }

  return (
    <AppShell activeRoute="/planner/timeline" flexContent>
      <ScrollView style={styles.fill} contentContainerStyle={styles.page}>
        <View style={styles.headerBlock}>
          <Text style={styles.tripTitle} numberOfLines={1}>
            {planner.title}
          </Text>
          <Text style={styles.tripDate}>
            {dot(planner.startDate)} - {dot(planner.endDate)}
          </Text>
        </View>

        <View style={styles.controlRow}>
          <View style={styles.switcherWrap}>
            <Pressable onPress={() => setSwitcherOpen((v) => !v)}>
              <PlusCircleIcon size={32} />
            </Pressable>
            <TripSwitcher
              open={switcherOpen}
              onToggle={() => setSwitcherOpen((v) => !v)}
              planners={myPlanners}
              onSelect={switchTrip}
              onCreateNew={() => router.push('/planner/new')}
              style={styles.switcherAnchor}
              hideTrigger
            />
          </View>

          <View style={styles.dayTabsRow}>
            {hasMoreDayTabs && (
              <Pressable
                style={styles.dayTabArrow}
                onPress={() =>
                  dayTabsScrollRef.current?.scrollTo({ x: Math.max(0, dayTabsScrollX - 240), animated: true })
                }
              >
                <Text style={styles.dayTabArrowText}>‹</Text>
              </Pressable>
            )}
            <ScrollView
              ref={dayTabsScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              onScroll={(e) => setDayTabsScrollX(e.nativeEvent.contentOffset.x)}
              scrollEventThrottle={16}
              style={styles.dayTabsScroll}
              contentContainerStyle={styles.dayTabsContent}
            >
              {days.map((d, i) => (
                <Pressable
                  key={`${d.date}-${i}`}
                  onPress={() => setSelectedDay(i)}
                  style={[styles.dayTab, i === selectedDay && styles.dayTabActive]}
                >
                  <Text style={[styles.dayTabText, i === selectedDay && styles.dayTabTextActive]}>{d.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {hasMoreDayTabs && (
              <Pressable
                style={styles.dayTabArrow}
                onPress={() => dayTabsScrollRef.current?.scrollTo({ x: dayTabsScrollX + 240, animated: true })}
              >
                <Text style={styles.dayTabArrowText}>›</Text>
              </Pressable>
            )}
          </View>

          <Pressable style={styles.filterButton}>
            <FilterIcon size={32} />
          </Pressable>
        </View>

        <View style={styles.timelineBody}>
          {currentSchedule.length === 0 && <Text style={styles.emptyLabel}>이 날의 일정이 아직 없어요</Text>}

          {currentSchedule.map((item, i) => (
            <View key={item.detailId} style={styles.timelineRow}>
              <View style={styles.railColumn}>
                <View style={styles.railDot} />
                {i < currentSchedule.length - 1 && <View style={styles.railLine} />}
              </View>
              <TimelineCard
                style={styles.timelineCard}
                height={ITEM_HEIGHT}
                photoColor={Colors.placeholder}
                imageUrl={item.imageUrl}
                tag={(item.customTag as TimelineTag | undefined) ?? TAG_BY_PLACE_TYPE[item.placeType ?? '']}
                title={item.placeName ?? ''}
                location={item.placeAddress ?? undefined}
                duration={item.duration ?? undefined}
                price={item.price ?? undefined}
                currency={item.currency ?? undefined}
                onMorePress={() => openEditItemForm(i)}
              />
            </View>
          ))}
        </View>

        <View style={styles.actionsRow}>
          <Pressable style={styles.addDayButton} onPress={openNewItemForm}>
            <Text style={styles.addDayLabel}>+ 일정 추가</Text>
          </Pressable>
          <Pressable style={styles.addDayButton} onPress={() => setPickerOpen(true)}>
            <Text style={styles.addDayLabel}>+ 장소 검색해서 추가</Text>
          </Pressable>
        </View>
      </ScrollView>

      {pickerOpen && <PlaceSearchModal onClose={() => setPickerOpen(false)} onPick={pickPlace} />}

      {editingIndex !== null && (
        <>
          <Pressable style={styles.editBackdrop} onPress={() => setEditingIndex(null)} />
          <View style={styles.editPanel}>
            <Text style={styles.editTitle}>{editingIndex === -1 ? '일정 추가' : '일정 수정'}</Text>

            <Text style={styles.editLabel}>제목</Text>
            <TextInput
              value={form.title}
              onChangeText={(v) => setForm((f) => ({ ...f, title: v }))}
              placeholder="예: 해운대 라멘 맛집"
              placeholderTextColor={Colors.primaryMuted}
              style={styles.editInput}
            />

            <Text style={styles.editLabel}>장소</Text>
            <TextInput
              value={form.location}
              onChangeText={(v) => setForm((f) => ({ ...f, location: v }))}
              placeholder="예: 부산 해운대구"
              placeholderTextColor={Colors.primaryMuted}
              style={styles.editInput}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.editLabel}>소요 시간</Text>
                <TextInput
                  value={form.duration}
                  onChangeText={(v) => setForm((f) => ({ ...f, duration: v }))}
                  placeholder="예: 1시간"
                  placeholderTextColor={Colors.primaryMuted}
                  style={styles.editInput}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.editLabel}>가격</Text>
                <TextInput
                  value={form.price}
                  onChangeText={(v) => setForm((f) => ({ ...f, price: v }))}
                  placeholder="예: 10,000"
                  placeholderTextColor={Colors.primaryMuted}
                  style={styles.editInput}
                />
              </View>
            </View>

            <Text style={styles.editLabel}>태그</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {TAGS.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => setForm((f) => ({ ...f, tag: f.tag === tag ? undefined : tag }))}
                  style={[styles.tagChip, form.tag === tag && styles.tagChipSelected]}
                >
                  <Text style={[styles.tagChipText, form.tag === tag && styles.tagChipTextSelected]}>{tag}</Text>
                </Pressable>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
              {editingIndex !== -1 && (
                <Pressable style={styles.deleteButton} onPress={deleteItem} disabled={saving}>
                  <Text style={styles.deleteButtonText}>삭제</Text>
                </Pressable>
              )}
              <Pressable style={styles.cancelButton} onPress={() => setEditingIndex(null)}>
                <Text style={styles.cancelButtonText}>취소</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={saveForm} disabled={saving}>
                <Text style={styles.saveButtonText}>{saving ? '저장 중...' : '저장'}</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
    </AppShell>
  );
}

const styles = {
  fill: { flex: 1 },
  page: {
    padding: 32,
    gap: 24,
    minHeight: '100%' as const,
  },
  headerBlock: {
    gap: 8,
  },
  tripTitle: {
    fontFamily: FontFamily.logo,
    fontSize: 30,
    color: Colors.primary,
  },
  tripDate: {
    fontFamily: FontFamily.regular,
    fontSize: 17,
    color: Colors.primary,
  },
  controlRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 16,
  },
  switcherWrap: {
    position: 'relative' as const,
  },
  switcherAnchor: {
    position: 'absolute' as const,
    top: 32,
    left: 0,
    width: 0,
    height: 0,
  },
  dayTabsRow: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    minWidth: 0,
  },
  dayTabsScroll: {
    flex: 1,
  },
  dayTabsContent: {
    gap: 8,
  },
  dayTab: {
    width: DAY_TAB_W,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    backgroundColor: Colors.white,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  dayTabActive: {
    backgroundColor: '#EAF2FF',
    borderColor: Colors.primary,
  },
  dayTabText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
  dayTabTextActive: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  dayTabArrow: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    backgroundColor: Colors.white,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  dayTabArrowText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  filterButton: {
    width: 32,
    height: 32,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  timelineBody: {
    gap: 26,
  },
  timelineRow: {
    flexDirection: 'row' as const,
    minHeight: ITEM_HEIGHT,
  },
  railColumn: {
    width: 40,
    alignItems: 'center' as const,
  },
  railDot: {
    width: 10,
    height: 10,
    marginTop: 4,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  railLine: {
    width: 1,
    flex: 1,
    backgroundColor: Colors.primaryMuted,
  },
  timelineCard: {
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  addDayButton: {
    height: 33,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  addDayLabel: {
    fontFamily: FontFamily.light,
    fontSize: 13,
    color: Colors.primary,
  },
  emptyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
    padding: 32,
  },
  editBackdrop: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 31, 97, 0.3)',
    zIndex: 900,
  },
  editPanel: {
    position: 'absolute' as const,
    top: '15%' as const,
    left: '50%' as const,
    transform: [{ translateX: -200 }],
    width: 400,
    zIndex: 901,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    boxShadow: '0px 12px 30px rgba(0, 31, 97, 0.25)',
  },
  editTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.primary,
    marginBottom: 14,
  },
  editLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
    marginTop: 10,
    marginBottom: 4,
  },
  editInput: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    borderRadius: 8,
    height: 36,
    paddingHorizontal: 10,
    outlineStyle: 'none' as any,
  },
  tagChip: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    paddingHorizontal: 12,
    height: 28,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  tagChipSelected: {
    backgroundColor: '#EAF2FF',
    borderColor: Colors.primary,
  },
  tagChipText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.primaryMuted,
  },
  tagChipTextSelected: {
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  saveButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F0F2F6',
    borderRadius: 8,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  cancelButtonText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.primary,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FDECEC',
    borderRadius: 8,
    height: 38,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  deleteButtonText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#C0392B',
  },
};
