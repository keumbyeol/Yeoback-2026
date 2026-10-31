
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  getSharedPlanners,
  type Planner,
} from '@/api/planner';

import { AppShell } from '@/common/components/layout/AppShell';
import { SharedTripCard } from '@/features/global/trips/shared/components/SharedTripCard';
import { SharedTripPreviewModal } from '@/features/global/trips/shared/components/SharedTripPreviewModal';

export default function SharedTripScreen() {
  const [sharedTrips, setSharedTrips] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [keyword, setKeyword] = useState('');

  const [selectedTrip, setSelectedTrip] = useState<Planner | null>(null);

  const loadSharedTrips = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    try {
      const result = await getSharedPlanners();
      setSharedTrips(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error('공유 여행 목록 조회 실패:', error);
      setLoadError('공유된 여행을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSharedTrips();
  }, [loadSharedTrips]);

  const visibleTrips = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase();

    if (!query) return sharedTrips;

    return sharedTrips.filter((trip) => {
      const title = (trip.title ?? '').toLocaleLowerCase();
      const region = (trip.region ?? '').toLocaleLowerCase();

      return title.includes(query) || region.includes(query);
    });
  }, [keyword, sharedTrips]);

  const handleSearch = () => {
    setKeyword(searchInput.trim());
  };

  return (
    <AppShell
      activeRoute="/global/trips/shared"
      mode="global"
      flexContent
    >
      <View className="flex-1 bg-background">
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow pb-20"
        >
          <View className="gap-7 px-5 py-7 tablet:px-8 tablet:py-8">
            {/* 페이지 제목 및 검색 */}
            <View className="flex-col gap-5 desktop:flex-row desktop:items-end desktop:justify-between">
              <View className="shrink gap-2">
                <Text className="font-nanum text-[36px] text-primary-deepdark">
                  여행 불러오기
                </Text>

                <Text className="font-pretendard text-base leading-6 text-text-secondary">
                  다른 여행자들이 공유한 여행을 살펴보고
                  나만의 플래너로 불러와 보세요.
                </Text>
              </View>

              <View className="w-full flex-row items-center gap-2 desktop:w-auto">
                <TextInput
                  value={searchInput}
                  onChangeText={setSearchInput}
                  onSubmitEditing={handleSearch}
                  placeholder="여행 제목 또는 지역 검색"
                  placeholderTextColor="#8A9AAB"
                  returnKeyType="search"
                  className="h-11 min-w-0 flex-1 rounded-lg border border-border-strong bg-white px-4 font-pretendard text-sm text-text desktop:w-[300px] desktop:flex-none"
                />

                <Pressable
                  onPress={handleSearch}
                  className="h-11 items-center justify-center rounded-lg bg-primary-deep px-5 active:opacity-75"
                >
                  <Text className="font-pretendard-medium text-sm text-white">
                    검색
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* 검색 결과 및 새로고침 */}
            {!loading && !loadError && (
              <View className="flex-row items-center justify-between gap-3">
                <Text className="font-pretendard-medium text-sm text-text-secondary">
                  {keyword
                    ? `'${keyword}' 검색 결과 ${visibleTrips.length}개`
                    : `공유된 여행 ${visibleTrips.length}개`}
                </Text>

                <Pressable
                  onPress={() => {
                    void loadSharedTrips();
                  }}
                  className="rounded-lg px-3 py-2 active:bg-primary-lighter"
                >
                  <Text className="font-pretendard-medium text-sm text-primary-deep">
                    새로고침
                  </Text>
                </Pressable>
              </View>
            )}

            {/* 콘텐츠 */}
            {loading ? (
              <View className="min-h-[260px] items-center justify-center gap-4">
                <ActivityIndicator
                  size="large"
                  color="#397FC2"
                />

                <Text className="font-pretendard text-sm text-text-secondary">
                  공유된 여행을 불러오는 중...
                </Text>
              </View>
            ) : loadError ? (
              <View className="min-h-[260px] items-center justify-center gap-4">
                <Text className="font-pretendard text-sm text-error">
                  {loadError}
                </Text>

                <Pressable
                  onPress={() => {
                    void loadSharedTrips();
                  }}
                  className="rounded-lg bg-primary-deep px-5 py-3 active:opacity-75"
                >
                  <Text className="font-pretendard-medium text-sm text-white">
                    다시 시도
                  </Text>
                </Pressable>
              </View>
            ) : visibleTrips.length === 0 ? (
              <View className="min-h-[280px] items-center justify-center gap-3 rounded-xl border border-dashed border-border-strong bg-white px-6">
                <Text className="text-center font-pretendard-semibold text-lg text-text">
                  {keyword
                    ? '검색 결과가 없습니다.'
                    : '아직 공유된 여행이 없습니다.'}
                </Text>

                <Text className="text-center font-pretendard text-sm text-text-secondary">
                  {keyword
                    ? '다른 여행 제목이나 지역으로 검색해 보세요.'
                    : '다른 여행자가 공유한 여행이 이곳에 표시됩니다.'}
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap gap-4">
                {visibleTrips.map((trip) => (
                  <View
                    key={trip.plannerId}
                    className="w-full min-w-0 tablet:w-[48%] wide:w-[32%]"
                  >
                    <SharedTripCard
                      trip={trip}
                      onPress={() => setSelectedTrip(trip)}
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>

        <SharedTripPreviewModal
          visible={selectedTrip !== null}
          trip={selectedTrip}
          onClose={() => setSelectedTrip(null)}
        />
      </View>
    </AppShell>
  );
}
