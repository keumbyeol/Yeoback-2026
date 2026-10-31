
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import {
  deletePlanner,
  getMyPlanners,
  type Planner,
} from '@/api/planner';

import { AppShell } from '@/common/components/layout/AppShell';
import { TripCard } from '@/features/global/trips/components/TripCard';
import EditTripModal from '@/features/global/trips/modals/EditTripModal';
import NewPlanModal from '@/features/planner/creation/modals/NewPlanModal';

import { Colors } from '@/constants/theme';
import { getPlannerMembers, type PlannerMemberRole } from '@/api/companion';
import { getMyPage } from '@/api/auth';

import {
  getActivePlannerIdImmediate,
  setActivePlannerIdImmediate,
} from '@/features/planner/hooks/useActivePlanner';

type SortType = 'latest' | 'oldest';

const formatDate = (iso: string) => {
  if (!iso) {
    return '';
  }

  return iso.replaceAll('-', '.');
};

const toCard = (planner: Planner) => ({
  title: planner.title,
  dateRange: `${formatDate(planner.startDate)} - ${formatDate(
    planner.endDate,
  ).slice(5)}`,
  description: planner.shared ? '함께하는 여행' : '',
  imageUrl: planner.coverImageUrl,
  themes: planner.themes ?? [],
  companionType: planner.companionType ?? null,
});

export default function TripListScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const compact = width < 950;
  const narrow = width < 600;

  const [planners, setPlanners] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);
  const [listLoadError, setListLoadError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState('');

  const [sortType, setSortType] =
    useState<SortType>('latest');

  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const [menuOpenId, setMenuOpenId] =
    useState<number | null>(null);

  const [deletingId, setDeletingId] =
    useState<number | null>(null);
  const [confirmPlanner, setConfirmPlanner] = useState<Planner | null>(null);
  const [confirmRole, setConfirmRole] = useState<PlannerMemberRole | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);
  const [roleByPlannerId, setRoleByPlannerId] = useState<Record<number, PlannerMemberRole>>({});
  const [messageModal, setMessageModal] = useState('');

  const [newPlanModalVisible, setNewPlanModalVisible] =
    useState(false);

  const [editingPlanner, setEditingPlanner] =
    useState<Planner | null>(null);

  // 여행 목록 조회
  useEffect(() => {
    let cancelled = false;

    const loadPlanners = async () => {
      try {
        setLoading(true);
        setListLoadError('');

        const data = await getMyPlanners();

        if (cancelled) {
          return;
        }

        if (Array.isArray(data)) {
          setPlanners(data);
          return;
        }

        console.error(
          '여행 목록 응답 형식 오류: 배열이 아닌 응답을 받았습니다.',
        );

        setListLoadError(
          '여행 목록 응답 형식이 올바르지 않습니다.',
        );
      } catch (error) {
        console.error('여행 기록 조회 실패:', error);

        if (!cancelled) {
          setListLoadError(
            '여행 기록을 불러오지 못했어요.',
          );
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

  // 여행 열기
  const openPlanner = async (plannerId: number) => {
    if (menuOpenId !== null) {
      return;
    }

    await setActivePlannerIdImmediate(plannerId);

    router.push('/planner/schedule/timeline');
  };

  // 검색
  const handleSearch = () => {
    setKeyword(searchInput.trim());
    setMenuOpenId(null);
    setSortMenuOpen(false);
  };

  // 여행 삭제
  const executeRemovePlanner = async (
    plannerId: number,
  ) => {
    setMenuOpenId(null);
    setDeletingId(plannerId);

    try {
      const currentActiveId =
        await getActivePlannerIdImmediate();

      await deletePlanner(plannerId);

      const nextPlanners = planners.filter(
        (planner) => planner.plannerId !== plannerId,
      );

      setPlanners(nextPlanners);

      if (currentActiveId === plannerId) {
        if (nextPlanners.length > 0) {
          const nextPlannerId =
            nextPlanners[0].plannerId;

          await setActivePlannerIdImmediate(
            nextPlannerId,
          );
        } else {
          await setActivePlannerIdImmediate(null);
        }
      }
    } catch (error) {
      console.error('여행 삭제 실패:', error);
      setMessageModal('여행을 삭제하거나 나가지 못했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setDeletingId(null);
    }
  };

  // 현재 로그인 계정은 실제 인증 API(/api/auth/me)에서 조회합니다.
  const resolvePlannerRole = async (plannerId: number): Promise<PlannerMemberRole> => {
    const [members, me] = await Promise.all([
      getPlannerMembers(plannerId),
      getMyPage(),
    ]);
    const email = me.email?.trim().toLowerCase();
    const membership = members.find(
      (member) => member.email?.trim().toLowerCase() === email,
    );
    if (!email || !membership) {
      throw new Error('현재 사용자의 플래너 참여 정보를 확인할 수 없습니다.');
    }
    setRoleByPlannerId((current) => ({ ...current, [plannerId]: membership.role }));
    return membership.role;
  };

  const openPlannerMenu = async (plannerId: number) => {
    setSortMenuOpen(false);
    if (menuOpenId === plannerId) {
      setMenuOpenId(null);
      return;
    }
    setMenuOpenId(plannerId);
    if (roleByPlannerId[plannerId]) return;
    setCheckingRole(true);
    try {
      await resolvePlannerRole(plannerId);
    } catch (error) {
      console.error('플래너 참여 정보 조회 실패:', error);
      setMenuOpenId(null);
      setMessageModal('플래너 참여 정보를 확인하지 못했습니다.');
    } finally {
      setCheckingRole(false);
    }
  };

  const removePlanner = async (planner: Planner) => {
    setMenuOpenId(null);
    setCheckingRole(true);
    try {
      const role = roleByPlannerId[planner.plannerId] ?? await resolvePlannerRole(planner.plannerId);
      setConfirmRole(role);
      setConfirmPlanner(planner);
    } catch (error) {
      console.error('플래너 삭제 권한 확인 실패:', error);
      setMessageModal('플래너 참여 정보를 확인하지 못했습니다.');
    } finally {
      setCheckingRole(false);
    }
  };

  const confirmRemovePlanner = async () => {
    if (!confirmPlanner || !confirmRole || deletingId !== null) return;
    const plannerId = confirmPlanner.plannerId;
    setConfirmPlanner(null);
    setConfirmRole(null);
    await executeRemovePlanner(plannerId);
  };

  // 여행 정보 수정 열기
  const openEditModal = (planner: Planner) => {
    setMenuOpenId(null);
    setSortMenuOpen(false);
    setEditingPlanner(planner);
  };

  // 여행 정보 수정 완료
  const handleEditSaved = (updatedPlanner: Planner) => {
    setPlanners((current) =>
      current.map((planner) =>
        planner.plannerId === updatedPlanner.plannerId
          ? {
              ...planner,
              ...updatedPlanner,
            }
          : planner,
      ),
    );

    setEditingPlanner(null);
  };

  // 검색 / 정렬 / 연도별 그룹
  const byYear = useMemo(() => {
    const query = keyword.trim().toLowerCase();

    const filtered = planners.filter((planner) =>
      planner.title.toLowerCase().includes(query),
    );

    const sorted = [...filtered].sort((a, b) => {
      const aTime = new Date(a.startDate).getTime();
      const bTime = new Date(b.startDate).getTime();

      if (sortType === 'oldest') {
        return aTime - bTime;
      }

      return bTime - aTime;
    });

    const groups = new Map<string, Planner[]>();

    for (const planner of sorted) {
      const year = planner.startDate.slice(0, 4);

      if (!groups.has(year)) {
        groups.set(year, []);
      }

      groups.get(year)!.push(planner);
    }

    const entries = [...groups.entries()];

    entries.sort((a, b) => {
      if (sortType === 'oldest') {
        return a[0].localeCompare(b[0]);
      }

      return b[0].localeCompare(a[0]);
    });

    return entries;
  }, [planners, keyword, sortType]);

  const hasAny = byYear.length > 0;

  // 새 여행 만들기 모달
  const handleAddTrip = () => {
    setMenuOpenId(null);
    setSortMenuOpen(false);
    setNewPlanModalVisible(true);
  };

  const closeNewPlanModal = () => {
    setNewPlanModalVisible(false);
  };

  return (
    <AppShell
      activeRoute="/global/trips"
      mode="global"
      flexContent
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 80,
        }}
        showsVerticalScrollIndicator
      >
        <View className="w-full gap-8 px-5 py-7 md:px-8 md:py-8">
          {/* 상단 제목 / 검색 / 정렬 */}
          <View
            className={
              compact
                ? 'gap-5'
                : 'flex-row items-end justify-between gap-6'
            }
          >
            <View>
              <Text className="font-nanum text-[34px] text-[#173C76]">
                여행 기록
              </Text>

              <Text className="mt-2 font-pretendard text-[16px] text-[#4B5563]">
                지금까지의 여행을 모아보세요
              </Text>
            </View>

            <View
              className={
                narrow
                  ? 'gap-3'
                  : 'flex-row items-center gap-3'
              }
              style={
                compact
                  ? { width: '100%' }
                  : { width: '58%' }
              }
            >
              <View className="min-w-0 flex-1 flex-row gap-2">
                <View className="h-[38px] min-w-0 flex-1 justify-center rounded-lg border border-[#A8BAD1] bg-white px-4">
                  <TextInput
                    value={searchInput}
                    onChangeText={setSearchInput}
                    onSubmitEditing={handleSearch}
                    placeholder="제목으로 여행을 검색해 보세요"
                    placeholderTextColor={
                      Colors.primaryMuted
                    }
                    returnKeyType="search"
                    className="w-full font-pretendard text-[14px] text-[#173C76]"
                  />
                </View>

                <Pressable
                  onPress={handleSearch}
                  className="h-[38px] items-center justify-center rounded-lg bg-[#173C76] px-4"
                >
                  <Text className="font-pretendard-medium text-[14px] text-white">
                    검색
                  </Text>
                </Pressable>
              </View>

              <View className="relative z-50 self-start">
                <Pressable
                  onPress={() => {
                    setMenuOpenId(null);
                    setSortMenuOpen((current) => !current);
                  }}
                  className="h-[38px] min-w-[140px] flex-row items-center justify-between gap-3 rounded-lg border border-[#A8BAD1] bg-white px-3"
                >
                  <Text className="font-pretendard-medium text-[13px] text-[#173C76]">
                    {sortType === 'latest'
                      ? '최신 여행순'
                      : '오래된 여행순'}
                  </Text>

                  <Text className="text-[#6D809B]">
                    ▾
                  </Text>
                </Pressable>

                {sortMenuOpen && (
                  <View className="absolute right-0 top-11 z-50 w-[160px] overflow-hidden rounded-lg border border-[#A8BAD1] bg-white shadow-lg">
                    {(
                      ['latest', 'oldest'] as const
                    ).map((value) => (
                      <Pressable
                        key={value}
                        onPress={() => {
                          setSortType(value);
                          setSortMenuOpen(false);
                        }}
                        className="min-h-[42px] justify-center px-4"
                      >
                        <Text
                          className={
                            sortType === value
                              ? 'font-pretendard-semibold text-[#173C76]'
                              : 'font-pretendard text-[#4B5563]'
                          }
                        >
                          {value === 'latest'
                            ? '최신 여행순'
                            : '오래된 여행순'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* 여행 통계 / 여행 목록 */}
          <View
            className={
              compact
                ? 'gap-7'
                : 'flex-row items-start gap-8'
            }
          >
            {/* 통계 카드 */}
            <View
              className={
                compact
                  ? 'w-full rounded-lg border border-dashed border-[#6D809B] px-6 py-5'
                  : 'w-[250px] shrink-0 rounded-lg border border-dashed border-[#6D809B] px-6 py-5'
              }
            >
              <Text className="text-center font-pretendard-medium text-[18px] text-[#173C76]">
                현재까지의 기록
              </Text>

              <View className="my-4 border-b border-dashed border-[#A8BAD1]" />

              <View className="flex-row items-center justify-between px-1">
                <Text className="font-pretendard text-[22px] text-[#173C76]">
                  Trips
                </Text>

                <Text className="font-pretendard-bold text-[38px] text-[#173C76]">
                  {planners.length}
                </Text>
              </View>

              <Pressable
                onPress={handleAddTrip}
                accessibilityRole="button"
                className="mt-3 self-end px-1 py-2"
              >
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                  + 여행 추가
                </Text>
              </Pressable>
            </View>

            {/* 여행 카드 목록 */}
            <View className="w-full min-w-0 max-w-[1000px] flex-1 gap-8">
              {loading && (
                <View className="items-center gap-3 py-10">
                  <ActivityIndicator
                    color={Colors.primary}
                  />

                  <Text className="font-pretendard text-[#4B5563]">
                    여행 기록을 불러오는 중...
                  </Text>
                </View>
              )}

              {!loading && !!listLoadError && (
                <Text className="font-pretendard text-[15px] text-[#C0392B]">
                  {listLoadError}
                </Text>
              )}

              {!loading &&
                !listLoadError &&
                !hasAny &&
                !!keyword && (
                  <Text className="pt-5 font-pretendard text-[16px] text-[#4B5563]">
                    검색 결과가 없어요
                  </Text>
                )}

              {!loading &&
                !listLoadError &&
                byYear.map(([year, items]) => (
                  <View
                    key={year}
                    className="gap-[18px]"
                  >
                    <Text className="font-pretendard-semibold text-[26px] text-[#173C76]">
                      {year}
                    </Text>

                    {items.map((planner) => (
                      <TripCard
                        key={planner.plannerId}
                        {...toCard(planner)}
                        onPress={() => {
                          void openPlanner(
                            planner.plannerId,
                          );
                        }}
                        onMenuPress={() => {
                          void openPlannerMenu(planner.plannerId);
                        }}
                        menuContent={
                          menuOpenId === planner.plannerId ? (
                            <View className="min-w-[130px]">
                              <Pressable
                                onPress={(event) => {
                                  event.stopPropagation?.();

                                  openEditModal(planner);
                                }}
                                className="min-h-[42px] justify-center px-4"
                              >
                                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                                  수정
                                </Text>
                              </Pressable>

                              <View className="h-px bg-[#D6E0ED]" />

                              <Pressable
                                onPress={(event) => {
                                  event.stopPropagation?.();

                                  void removePlanner(planner);
                                }}
                                disabled={checkingRole || deletingId === planner.plannerId}
                                className="min-h-[42px] justify-center px-4"
                              >
                                <Text className="font-pretendard-medium text-[14px] text-[#C0392B]">
                                  {deletingId === planner.plannerId ? '처리 중...' : checkingRole && !roleByPlannerId[planner.plannerId] ? '확인 중...' : roleByPlannerId[planner.plannerId] === 'OWNER' ? '플래너 삭제' : '플래너 나가기'}
                                </Text>
                              </Pressable>
                            </View>
                          ) : undefined
                        }
                      />
                    ))}
                  </View>
                ))}

              {/* 여행 목록 마지막의 추가 카드 */}
              {!loading && !listLoadError && (
                <TripCard
                  variant="add"
                  onPress={handleAddTrip}
                />
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* 삭제/나가기 확인: 확인 버튼을 눌러야만 API 호출 */}
      <Modal visible={confirmPlanner !== null} transparent animationType="fade"
        onRequestClose={() => { if (deletingId === null) { setConfirmPlanner(null); setConfirmRole(null); } }}>
        <View className="flex-1 items-center justify-center bg-black/40 px-5">
          <View className="w-full max-w-[390px] rounded-2xl bg-white px-7 py-7">
            <Text className="text-center font-pretendard-semibold text-[19px] text-[#173C76]">
              {confirmRole === 'OWNER' ? '정말 삭제하시겠습니까?' : '정말 나가시겠습니까?'}
            </Text>
            <Text className="mt-3 text-center font-pretendard text-[14px] leading-[22px] text-[#4B5563]">
              {confirmRole === 'OWNER'
                ? '플래너와 모든 멤버의 여행 기록이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.'
                : '본인만 이 플래너에서 나가며, 다른 멤버의 여행 기록은 유지됩니다.'}
            </Text>
            <View className="mt-7 flex-row gap-3">
              <Pressable onPress={() => { setConfirmPlanner(null); setConfirmRole(null); }}
                className="h-[44px] flex-1 items-center justify-center rounded-lg border border-[#A8BAD1] bg-white">
                <Text className="font-pretendard-medium text-[14px] text-[#173C76]">취소</Text>
              </Pressable>
              <Pressable onPress={() => { void confirmRemovePlanner(); }}
                className="h-[44px] flex-1 items-center justify-center rounded-lg bg-[#C0392B]">
                <Text className="font-pretendard-semibold text-[14px] text-white">
                  {confirmRole === 'OWNER' ? '삭제' : '나가기'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* 오류 메시지: 시스템 Alert 대신 자체 모달 사용 */}
      <Modal visible={messageModal !== ''} transparent animationType="fade"
        onRequestClose={() => setMessageModal('')}>
        <View className="flex-1 items-center justify-center bg-black/40 px-5">
          <View className="w-full max-w-[390px] rounded-2xl bg-white px-7 py-7">
            <Text className="text-center font-pretendard text-[15px] leading-[24px] text-[#173C76]">
              {messageModal}
            </Text>
            <Pressable onPress={() => setMessageModal('')}
              className="mt-6 h-[44px] items-center justify-center rounded-lg bg-[#173C76]">
              <Text className="font-pretendard-semibold text-[14px] text-white">확인</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* 여행 정보 수정 모달 */}
      <EditTripModal
        planner={editingPlanner}
        onClose={() => setEditingPlanner(null)}
        onSaved={handleEditSaved}
      />

      {/* 새 여행 만들기 모달 */}
      <NewPlanModal
        visible={newPlanModalVisible}
        onClose={closeNewPlanModal}
      />
    </AppShell>
  );
}
