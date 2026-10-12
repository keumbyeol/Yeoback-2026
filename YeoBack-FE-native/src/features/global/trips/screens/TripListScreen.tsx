
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import {
  deletePlanner,
  getMyPlanners,
  getPlanner,
  updatePlanner,
  uploadPlannerImage,
  uploadPlannerImageFile,
  type Planner,
  type PlannerMember,
} from '@/api/planner';

import { AppShell } from '@/common/components/layout/AppShell';
import { TripCard } from '@/features/global/trips/components/TripCard';
import NewPlanModal from '@/features/planner/creation/modals/NewPlanModal';
import { Colors } from '@/constants/theme';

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

  const [sortType, setSortType] = useState<SortType>('latest');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 새 여행 만들기 모달
  const [newPlanModalVisible, setNewPlanModalVisible] = useState(false);

  // 여행 정보 수정 모달
  const [editingPlanner, setEditingPlanner] = useState<Planner | null>(
    null,
  );
  const [editTitle, setEditTitle] = useState('');
  const [editCoverImageUrl, setEditCoverImageUrl] = useState<
    string | null
  >(null);
  const [members, setMembers] = useState<PlannerMember[]>([]);
  const [editLoading, setEditLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // =========================================================
  // 여행 목록 조회
  // =========================================================

  useEffect(() => {
    let cancelled = false;

    const loadPlanners = async () => {
      try {
        setLoading(true);
        setListLoadError('');

        const data = await getMyPlanners();

        console.log('🔥 getMyPlanners 응답:', data);

        if (cancelled) {
          return;
        }

        if (Array.isArray(data)) {
          setPlanners(data);
          console.log('🔥 여행 개수:', data.length);
          return;
        }

        console.error(
          '여행 목록 응답 형식 오류: 배열이 아닌 응답을 받았습니다.',
        );

        setListLoadError(
          '여행 목록 응답 형식이 올바르지 않습니다.',
        );
      } catch (error) {
        console.error('🔥 여행 기록 조회 실패:', error);

        if (!cancelled) {
          setListLoadError('여행 기록을 불러오지 못했어요.');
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

  // =========================================================
  // 여행 열기
  // =========================================================

  const openPlanner = async (plannerId: number) => {
    if (menuOpenId !== null) {
      return;
    }

    await setActivePlannerIdImmediate(plannerId);

    router.push('/planner/schedule/timeline');
  };

  // =========================================================
  // 검색
  // =========================================================

  const handleSearch = () => {
    setKeyword(searchInput.trim());
    setMenuOpenId(null);
    setSortMenuOpen(false);
  };

  // =========================================================
  // 여행 삭제
  // =========================================================

  const executeRemovePlanner = async (plannerId: number) => {
    setMenuOpenId(null);
    setDeletingId(plannerId);

    try {
      console.log('여행 삭제 시작:', plannerId);

      const currentActiveId =
        await getActivePlannerIdImmediate();

      await deletePlanner(plannerId);

      const nextPlanners = planners.filter(
        (planner) => planner.plannerId !== plannerId,
      );

      setPlanners(nextPlanners);

      if (currentActiveId === plannerId) {
        if (nextPlanners.length > 0) {
          const nextPlannerId = nextPlanners[0].plannerId;

          await setActivePlannerIdImmediate(nextPlannerId);

          console.log(
            '활성 여행 자동 변경:',
            nextPlannerId,
          );
        } else {
          await setActivePlannerIdImmediate(null);

          console.log(
            '남은 여행 없음 - active planner 제거',
          );
        }
      }

      console.log('여행 삭제 성공:', plannerId);
    } catch (error) {
      console.error('여행 삭제 실패:', error);

      if (Platform.OS === 'web') {
        window.alert('여행을 삭제하지 못했습니다.');
      } else {
        Alert.alert(
          '삭제 실패',
          '여행을 삭제하지 못했습니다.',
        );
      }
    } finally {
      setDeletingId(null);
    }
  };

  const removePlanner = async (plannerId: number) => {
    await executeRemovePlanner(plannerId);
  };

  // =========================================================
  // 여행 정보 수정 모달
  // =========================================================

  const openEditModal = async (planner: Planner) => {
    console.log(
      '여행 수정 열기:',
      planner.plannerId,
    );

    setMenuOpenId(null);
    setEditingPlanner(planner);
    setEditTitle(planner.title);
    setEditCoverImageUrl(planner.coverImageUrl);
    setMembers([]);
    setEditLoading(true);

    try {
      const detail = await getPlanner(planner.plannerId);

      setMembers(
        Array.isArray(detail.members)
          ? detail.members
          : [],
      );

      setEditTitle(detail.title);
      setEditCoverImageUrl(detail.coverImageUrl);
    } catch (error) {
      console.error('여행 상세 조회 실패:', error);
    } finally {
      setEditLoading(false);
    }
  };

  const closeEditModal = () => {
    if (saving || imageUploading) {
      return;
    }

    setEditingPlanner(null);
    setEditTitle('');
    setEditCoverImageUrl(null);
    setMembers([]);
  };

  // =========================================================
  // 대표 사진 변경
  // =========================================================

  const changeCoverImage = async () => {
    if (imageUploading) {
      return;
    }

    try {
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.85,
        });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];

      setImageUploading(true);

      let uploaded:
        | {
            imageUrl: string;
          }
        | undefined;

      if (Platform.OS === 'web' && asset.file) {
        uploaded = await uploadPlannerImageFile(
          asset.file,
        );
      } else {
        uploaded = await uploadPlannerImage({
          uri: asset.uri,
          name:
            asset.fileName ??
            `trip-cover-${Date.now()}.jpg`,
          type: asset.mimeType ?? 'image/jpeg',
        });
      }

      setEditCoverImageUrl(uploaded.imageUrl);
    } catch (error) {
      console.error(
        '대표 사진 업로드 실패:',
        error,
      );

      if (Platform.OS === 'web') {
        window.alert(
          '대표 사진 업로드에 실패했습니다.',
        );
      } else {
        Alert.alert(
          '업로드 실패',
          '대표 사진을 업로드하지 못했습니다.',
        );
      }
    } finally {
      setImageUploading(false);
    }
  };

  const removeCoverImage = () => {
    setEditCoverImageUrl(null);
  };

  // =========================================================
  // 여행 정보 저장
  // =========================================================

  const savePlannerEdit = async () => {
    if (!editingPlanner) {
      return;
    }

    const nextTitle = editTitle.trim();

    if (!nextTitle) {
      if (Platform.OS === 'web') {
        window.alert('여행 제목을 입력해주세요.');
      } else {
        Alert.alert(
          '제목 확인',
          '여행 제목을 입력해주세요.',
        );
      }

      return;
    }

    try {
      setSaving(true);

      const updated = await updatePlanner(
        editingPlanner.plannerId,
        {
          title: nextTitle,
          startDate: editingPlanner.startDate,
          endDate: editingPlanner.endDate,
          shared: editingPlanner.shared,
          totalBudget: editingPlanner.totalBudget,
          coverImageUrl: editCoverImageUrl ?? '',
        },
      );

      setPlanners((prev) =>
        prev.map((planner) =>
          planner.plannerId === editingPlanner.plannerId
            ? {
                ...planner,
                ...updated,
                title: nextTitle,
                coverImageUrl: editCoverImageUrl,
              }
            : planner,
        ),
      );

      setEditingPlanner(null);
      setMembers([]);
    } catch (error) {
      console.error('여행 수정 실패:', error);

      if (Platform.OS === 'web') {
        window.alert(
          '여행 정보를 저장하지 못했습니다.',
        );
      } else {
        Alert.alert(
          '저장 실패',
          '여행 정보를 저장하지 못했습니다.',
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // 검색 / 정렬 / 연도별 그룹
  // =========================================================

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

  // =========================================================
  // 새 여행 만들기 모달
  // =========================================================

  const handleAddTrip = () => {
    setMenuOpenId(null);
    setSortMenuOpen(false);
    setNewPlanModalVisible(true);
  };

  const closeNewPlanModal = () => {
    setNewPlanModalVisible(false);
  };

  // =========================================================
  // 화면
  // =========================================================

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
                    placeholderTextColor={Colors.primaryMuted}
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
                    setSortMenuOpen((v) => !v);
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
                    {(['latest', 'oldest'] as const).map(
                      (value) => (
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
                      ),
                    )}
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
                          setSortMenuOpen(false);

                          setMenuOpenId((current) =>
                            current === planner.plannerId
                              ? null
                              : planner.plannerId,
                          );
                        }}
                        menuContent={
                          menuOpenId === planner.plannerId ? (
                            <View className="min-w-[130px]">
                              <Pressable
                                onPress={(event) => {
                                  event.stopPropagation?.();

                                  void openEditModal(
                                    planner,
                                  );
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

                                  void removePlanner(
                                    planner.plannerId,
                                  );
                                }}
                                disabled={
                                  deletingId ===
                                  planner.plannerId
                                }
                                className="min-h-[42px] justify-center px-4"
                              >
                                <Text className="font-pretendard-medium text-[14px] text-[#C0392B]">
                                  {deletingId ===
                                  planner.plannerId
                                    ? '삭제 중...'
                                    : '삭제'}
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

      {/* =====================================================
          여행 정보 수정 모달
      ===================================================== */}

      <Modal
        visible={editingPlanner !== null}
        transparent
        animationType="fade"
        onRequestClose={closeEditModal}
      >
        <View className="flex-1 items-center justify-center bg-[#0D24474D] p-4">
          <Pressable
            className="absolute inset-0"
            onPress={closeEditModal}
          />

          <View className="max-h-[88%] w-full max-w-[620px] overflow-hidden rounded-2xl border border-[#D6E0ED] bg-white">
            {/* 모달 제목 */}
            <View className="flex-row items-start justify-between border-b border-[#D6E0ED] px-5 pb-5 pt-6">
              <View>
                <Text className="font-pretendard-semibold text-[24px] text-[#173C76]">
                  여행 정보 수정
                </Text>

                <Text className="mt-1 font-pretendard text-[14px] text-[#4B5563]">
                  여행의 대표 사진과 제목을 변경할 수 있어요
                </Text>
              </View>

              <Pressable
                onPress={closeEditModal}
                className="h-8 w-8 items-center justify-center rounded-full"
              >
                <Text className="font-pretendard text-[26px] text-[#6D809B]">
                  ×
                </Text>
              </Pressable>
            </View>

            {editLoading ? (
              <View className="min-h-[300px] items-center justify-center gap-3">
                <ActivityIndicator
                  color={Colors.primary}
                />

                <Text className="font-pretendard text-[15px] text-[#4B5563]">
                  여행 정보를 불러오는 중...
                </Text>
              </View>
            ) : (
              <ScrollView
                className="px-5 pt-5"
                contentContainerStyle={{
                  paddingBottom: 16,
                }}
                showsVerticalScrollIndicator={false}
              >
                {/* 대표 사진 */}
                <View className="mb-7">
                  <Text className="mb-3 font-pretendard-semibold text-[16px] text-[#173C76]">
                    대표 사진
                  </Text>

                  <View className="relative h-[210px] w-full overflow-hidden rounded-lg border border-[#D6E0ED] bg-[#E6E6E6]">
                    {Boolean(editCoverImageUrl) ? (
                      <Image
                        source={{
                          uri: editCoverImageUrl as string,
                        }}
                        resizeMode="cover"
                        className="h-full w-full"
                      />
                    ) : (
                      <View className="flex-1 items-center justify-center">
                        <Text className="font-pretendard text-[14px] text-[#6D809B]">
                          대표 사진이 없습니다
                        </Text>
                      </View>
                    )}

                    {imageUploading && (
                      <View className="absolute inset-0 items-center justify-center gap-2 bg-[#0D244780]">
                        <ActivityIndicator
                          color={Colors.white}
                        />

                        <Text className="font-pretendard-medium text-[14px] text-white">
                          업로드 중...
                        </Text>
                      </View>
                    )}
                  </View>

                  <View className="mt-3 flex-row items-center gap-3">
                    <Pressable
                      onPress={() => {
                        void changeCoverImage();
                      }}
                      disabled={imageUploading}
                      className="h-[38px] items-center justify-center rounded-lg border border-[#173C76] px-4"
                    >
                      <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                        {editCoverImageUrl
                          ? '사진 변경'
                          : '사진 추가'}
                      </Text>
                    </Pressable>

                    {Boolean(editCoverImageUrl) && (
                      <Pressable
                        onPress={removeCoverImage}
                        disabled={imageUploading}
                        className="h-[38px] items-center justify-center px-3"
                      >
                        <Text className="font-pretendard-medium text-[14px] text-[#C0392B]">
                          사진 삭제
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                {/* 제목 */}
                <View className="mb-7">
                  <Text className="mb-3 font-pretendard-semibold text-[16px] text-[#173C76]">
                    제목
                  </Text>

                  <TextInput
                    value={editTitle}
                    onChangeText={setEditTitle}
                    placeholder="여행 제목을 입력해주세요"
                    placeholderTextColor={
                      Colors.primaryMuted
                    }
                    className="h-11 w-full rounded-lg border border-[#A8BAD1] px-4 font-pretendard text-[15px] text-[#173C76]"
                  />
                </View>

                {/* 멤버 목록 */}
                <View className="mb-7">
                  <View className="flex-row items-center justify-between">
                    <Text className="mb-3 font-pretendard-semibold text-[16px] text-[#173C76]">
                      멤버 목록
                    </Text>

                    <Text className="mb-2 font-pretendard text-[13px] text-[#6D809B]">
                      {members.length}명
                    </Text>
                  </View>

                  <View className="overflow-hidden rounded-lg border border-[#D6E0ED]">
                    {members.length === 0 ? (
                      <Text className="p-4 font-pretendard text-[14px] text-[#4B5563]">
                        등록된 멤버가 없습니다.
                      </Text>
                    ) : (
                      members.map((member) => (
                        <View
                          key={member.memberId}
                          className="min-h-[62px] flex-row items-center gap-3 border-b border-[#D6E0ED] px-4"
                        >
                          <View className="h-[34px] w-[34px] items-center justify-center rounded-full bg-[#E6E6E6]">
                            <Text className="font-pretendard-semibold text-[14px] text-[#173C76]">
                              {member.nickname
                                ?.trim()
                                ?.slice(0, 1) || '?'}
                            </Text>
                          </View>

                          <View className="min-w-0 flex-1">
                            <Text className="font-pretendard-medium text-[14px] text-[#173C76]">
                              {member.nickname}
                            </Text>

                            <Text className="mt-0.5 font-pretendard text-[12px] text-[#6D809B]">
                              {member.email}
                            </Text>
                          </View>

                          <Text className="font-pretendard-medium text-[12px] text-[#6D809B]">
                            {member.role === 'Owner'
                              ? '방장'
                              : '멤버'}
                          </Text>
                        </View>
                      ))
                    )}
                  </View>

                  <Text className="mt-2 font-pretendard text-[12px] text-[#6D809B]">
                    멤버 관리 기능은 추후 추가될 예정입니다.
                  </Text>
                </View>
              </ScrollView>
            )}

            {/* 하단 버튼 */}
            {!editLoading && (
              <View className="flex-row justify-end gap-3 border-t border-[#D6E0ED] px-5 py-5">
                <Pressable
                  onPress={closeEditModal}
                  disabled={saving}
                  className="h-10 min-w-[84px] items-center justify-center rounded-lg border border-[#D6E0ED] px-4"
                >
                  <Text className="font-pretendard-medium text-[14px] text-[#4B5563]">
                    취소
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    void savePlannerEdit();
                  }}
                  disabled={
                    saving || imageUploading
                  }
                  className={`h-10 min-w-[90px] items-center justify-center rounded-lg bg-[#173C76] px-4 ${
                    saving || imageUploading
                      ? 'opacity-55'
                      : ''
                  }`}
                >
                  {saving ? (
                    <ActivityIndicator
                      color={Colors.white}
                    />
                  ) : (
                    <Text className="font-pretendard-medium text-[14px] text-white">
                      저장
                    </Text>
                  )}
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* =====================================================
          새 여행 만들기 모달
      ===================================================== */}

      <NewPlanModal
        visible={newPlanModalVisible}
        onClose={closeNewPlanModal}
      />
    </AppShell>
  );
}
