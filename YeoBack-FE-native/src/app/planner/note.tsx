import { usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/common/AppShell';
import { Toast, useToast } from '@/components/common/Toast';
import { NoteToolbar } from '@/components/planner/NoteToolbar';
import { PlannerTripHeader } from '@/components/planner/PlannerTripHeader';
import { PlannerViewToggle } from '@/components/planner/PlannerViewToggle';
import { TripSwitcher } from '@/components/planner/TripSwitcher';
import { PlusCircleIcon } from '@/components/planner/icons';
import { Colors, FontFamily } from '@/constants/theme';
import { usePersistedState } from '@/hooks/usePersistedState';
import { getMyPlanners, getPlanner, type Planner, type PlannerWithDetails } from '@/lib/api/planner';
import { setActivePlannerIdImmediate, useActivePlannerId } from '@/lib/planner/activePlanner';

const c = (left: number, top: number, width?: number, height?: number) => ({
  position: 'absolute' as const,
  left,
  top,
  ...(width !== undefined ? { width } : {}),
  ...(height !== undefined ? { height } : {}),
});

/** "2026-07-11" -> "2026.07.11" */
const dot = (iso?: string | null) => (iso ? iso.replaceAll('-', '.') : '');

export default function NoteScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const [plannerId, , plannerIdReady] = useActivePlannerId();
  const [planner, setPlanner] = useState<PlannerWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [myPlanners, setMyPlanners] = useState<Planner[]>([]);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const { toast, showToast } = useToast();

  // 선택된 여행이 아예 없으면 "여행 추가하기" 모달을 바로 띄움. /planner/new 흐름(AI 생성 로딩
  // 포함)이 이미 이 화면 위에 떠 있는 동안엔 다시 밀어넣지 않음 — timeline.tsx와 동일한 이유
  useEffect(() => {
    if (plannerIdReady && !plannerId && pathname === '/planner/note') {
      router.push('/planner/new');
    }
  }, [plannerIdReady, plannerId, pathname, router]);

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

  const switchTrip = async (id: number) => {
    setSwitcherOpen(false);
    await setActivePlannerIdImmediate(id);
    router.replace('/planner/note');
  };

  // 자유 메모 본문은 아직 저장 API가 없어서 브라우저에만 저장 — 플래너별로 구분해서 저장됨
  const [noteText, setNoteText] = usePersistedState(`planner-note-${plannerId ?? 'none'}`, '');

  if (!plannerId) {
    // "여행 추가하기" 모달로 자동 이동 중 — 그동안은 빈 화면만
    return <AppShell activeRoute="/planner/note" contentWidth={1343} contentHeight={1027}>{null}</AppShell>;
  }

  if (loading) {
    return (
      <AppShell activeRoute="/planner/note" contentWidth={1343} contentHeight={1027}>
        <Text style={[c(163, 120, 400, 28), styles.emptyLabel]}>불러오는 중...</Text>
      </AppShell>
    );
  }

  if (loadError || !planner) {
    return (
      <AppShell activeRoute="/planner/note" contentWidth={1343} contentHeight={1027}>
        <Text style={[c(163, 120, 500, 28), styles.emptyLabel]}>{loadError || '여행 정보를 찾을 수 없어요.'}</Text>
      </AppShell>
    );
  }

  return (
    <AppShell activeRoute="/planner/note" contentWidth={1343} contentHeight={1027}>
      <PlannerTripHeader left={0} top={0} title={planner.title} dateRange={`${dot(planner.startDate)} - ${dot(planner.endDate)}`} />
      <NoteToolbar left={0} top={0} charCount={noteText.length} />
      {/* 예전엔 router.back()으로 눌러서 노트/데이터 사이를 오가던 버튼 — 타임라인처럼
          지금 여행 목록 + "새 여행 만들기"가 뜨는 스위처를 열도록 바꿈 (바로 모달로 안 넘어감).
          드롭다운이 이 버튼 바로 옆에서 뜨도록 TripSwitcher를 여기로 옮겨 겹쳐 배치함.
          NoteToolbar 다음에 둬서(= 나중에 그려져서) box-none 영역 판정 이슈 없이 항상 눌리게 함 */}
      <Pressable style={c(163, 199, 32, 32)} onPress={() => setSwitcherOpen((v) => !v)}>
        <PlusCircleIcon size={32} />
      </Pressable>
      <TripSwitcher
        open={switcherOpen}
        onToggle={() => setSwitcherOpen((v) => !v)}
        planners={myPlanners}
        onSelect={switchTrip}
        onCreateNew={() => router.push('/planner/new')}
        style={c(163, 231, 0, 0)}
        hideTrigger
      />
      <Pressable style={[c(1258, 199, 80, 32), styles.saveButton]} onPress={() => showToast('저장되었습니다')}>
        <Text style={styles.saveButtonText}>저장</Text>
      </Pressable>
      <View style={[c(163, 236, 1095, 1), { backgroundColor: Colors.primaryMuted }]} />

      <PlannerViewToggle left={0} top={0} localTop={271} />

      <TextInput
        value={noteText}
        onChangeText={setNoteText}
        placeholder="자유롭게 여행을 계획하세요"
        placeholderTextColor={Colors.primaryMuted}
        multiline
        style={[c(163, 320, 1095, 500), styles.noteInput]}
      />

      {toast ? <Toast key={toast.key} message={toast.message} /> : null}
    </AppShell>
  );
}

const styles = {
  emptyLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primaryMuted,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  saveButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.white,
  },
  noteInput: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.primary,
    padding: 0,
    textAlignVertical: 'top' as const,
    outlineStyle: 'none' as any,
  },
};
