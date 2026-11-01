import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock3,
  Map,
  MapPin,
  Trophy,
} from 'lucide-react-native';

import { ScratchMap } from '@/features/global/challenge/components/ScratchMap';
import { PhotoChecklist } from '@/features/global/challenge/components/PhotoCheckList';

import {
  getChallenge,
  revealChallengeRegion,
  type ChallengeDetail,
} from '@/api/challenge';

import { AppShell } from '@/common/components/layout/AppShell';

export default function ChallengeDetailScreen() {
  const { challengeId } = useLocalSearchParams<{
    challengeId?: string;
  }>();

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [challenge, setChallenge] =
    useState<ChallengeDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [revealingRegionId, setRevealingRegionId] =
    useState<number | null>(null);

  const [revealError, setRevealError] =
    useState<string | null>(null);

  const revealingRef = useRef(false);

  const loadChallenge = useCallback(
    async (showLoading = true) => {
      const id = Number(challengeId);

      if (
        !challengeId ||
        !Number.isSafeInteger(id) ||
        id <= 0
      ) {
        setChallenge(null);
        setError('올바르지 않은 챌린지 주소예요.');
        setLoading(false);
        return;
      }

      if (showLoading) {
        setLoading(true);
      }

      setError(null);

      try {
        const data = await getChallenge(id);
        setChallenge(data);
      } catch (err) {
        console.error('챌린지 상세 조회 실패:', err);

        if (showLoading) {
          setChallenge(null);
          setError('챌린지 정보를 불러오지 못했어요.');
        }
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [challengeId]
  );

  useEffect(() => {
    void loadChallenge();
  }, [loadChallenge]);

  const handleRevealRegion = useCallback(
    async (regionId: number) => {
      const id = Number(challengeId);

      if (
        !challenge ||
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        revealingRef.current
      ) {
        return;
      }

      const targetRegion = (challenge.regions ?? []).find(
        (region) => region.regionId === regionId
      );

      if (
        !targetRegion ||
        targetRegion.status !== 'REVEALABLE'
      ) {
        return;
      }

      revealingRef.current = true;
      setRevealingRegionId(regionId);
      setRevealError(null);

      try {
        await revealChallengeRegion(id, regionId);

        const updatedChallenge = await getChallenge(id);
        setChallenge(updatedChallenge);
      } catch (err) {
        console.error('챌린지 지역 공개 실패:', err);

        setRevealError(
          '지역을 공개하지 못했어요. 잠시 후 다시 시도해 주세요.'
        );

        try {
          const refreshedChallenge =
            await getChallenge(id);

          setChallenge(refreshedChallenge);
        } catch (refreshError) {
          console.error(
            '챌린지 상태 재조회 실패:',
            refreshError
          );
        }
      } finally {
        revealingRef.current = false;
        setRevealingRegionId(null);
      }
    },
    [challenge, challengeId]
  );

  const isPhotoChecklist =
    challenge?.challengeType === 'PHOTO_CHECKLIST';

  const photoItems = isPhotoChecklist
    ? (challenge?.items ?? [])
    : [];

  const pendingCount = photoItems.filter(
    (item) => item.status === 'PENDING'
  ).length;

  const approvedCount = photoItems.filter(
    (item) => item.status === 'APPROVED'
  ).length;

  return (
    <AppShell
      activeRoute="/global/challenge"
      flexContent
    >
      <ScrollView
        className="min-w-0 flex-1 bg-background"
        contentContainerStyle={{
          paddingHorizontal: isMobile ? 16 : 32,
          paddingTop: isMobile ? 20 : 32,
          paddingBottom: 48,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          className="w-full self-center gap-6"
          style={{ maxWidth: 1200 }}
        >
          <Pressable
            onPress={() =>
              router.replace('/global/challenge')
            }
            className="flex-row items-center self-start gap-2 py-2"
          >
            <ArrowLeft
              size={19}
              color="#60748A"
            />

            <Text className="font-pretendard-medium text-[14px] text-text-secondary">
              챌린지 목록
            </Text>
          </Pressable>

          {loading ? (
            <View className="min-h-[350px] items-center justify-center gap-3">
              <ActivityIndicator
                size="large"
                color="#6A9DD2"
              />

              <Text className="font-pretendard text-[14px] text-text-secondary">
                챌린지를 불러오는 중이에요.
              </Text>
            </View>
          ) : error || !challenge ? (
            <View className="min-h-[280px] items-center justify-center gap-4 rounded-card border border-border bg-white p-6">
              <Text className="font-pretendard-medium text-[15px] text-text">
                {error ??
                  '챌린지를 찾을 수 없어요.'}
              </Text>

              <Pressable
                onPress={() =>
                  void loadChallenge()
                }
                className="rounded-button bg-primary px-5 py-3"
              >
                <Text className="font-pretendard-semibold text-[13px] text-white">
                  다시 시도
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View className="gap-2">
                <Text className="font-nanum text-[34px] text-text">
                  {challenge.title}
                </Text>

                <Text className="font-pretendard text-[15px] text-text-secondary">
                  {challenge.description ||
                    (isPhotoChecklist
                      ? '여행지에서 사진을 촬영하고 인증을 완료해 보세요.'
                      : '여행의 발자취를 지도로 완성해 보세요.')}
                </Text>
              </View>

              <View className="flex-row flex-wrap gap-3">
                <View className="min-w-[140px] flex-1 gap-2 rounded-card border border-border bg-white p-4">
                  {isPhotoChecklist ? (
                    <CheckCircle2
                      size={22}
                      color="#397FC2"
                    />
                  ) : (
                    <MapPin
                      size={22}
                      color="#397FC2"
                    />
                  )}

                  <Text className="font-pretendard text-[12px] text-text-secondary">
                    {isPhotoChecklist
                      ? '인증 완료'
                      : '공개한 지역'}
                  </Text>

                  <Text className="font-pretendard-bold text-[24px] text-text">
                    {isPhotoChecklist
                      ? approvedCount
                      : challenge.revealedCount}{' '}
                    / {challenge.targetCount}
                  </Text>
                </View>

                <View className="min-w-[140px] flex-1 gap-2 rounded-card border border-border bg-white p-4">
                  {isPhotoChecklist ? (
                    <Clock3
                      size={22}
                      color="#397FC2"
                    />
                  ) : (
                    <Map
                      size={22}
                      color="#397FC2"
                    />
                  )}

                  <Text className="font-pretendard text-[12px] text-text-secondary">
                    {isPhotoChecklist
                      ? '심사 중'
                      : '스크래치 가능'}
                  </Text>

                  <Text className="font-pretendard-bold text-[24px] text-text">
                    {isPhotoChecklist
                      ? pendingCount
                      : challenge.revealableCount}
                    곳
                  </Text>
                </View>

                <View className="min-w-[140px] flex-1 gap-2 rounded-card border border-border bg-white p-4">
                  <Trophy
                    size={22}
                    color="#D6A14C"
                  />

                  <Text className="font-pretendard text-[12px] text-text-secondary">
                    달성률
                  </Text>

                  <Text className="font-pretendard-bold text-[24px] text-text">
                    {challenge.progressPercent}%
                  </Text>
                </View>
              </View>

              <View className="gap-3 rounded-card border border-border bg-white p-5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    {isPhotoChecklist && (
                      <Camera
                        size={20}
                        color="#397FC2"
                      />
                    )}

                    <Text className="font-pretendard-semibold text-[18px] text-text">
                      {isPhotoChecklist
                        ? '나의 사진 인증 챌린지'
                        : '나의 스크래치 지도'}
                    </Text>
                  </View>

                  <Text className="font-pretendard-medium text-[12px] text-primary-deep">
                    {challenge.completed
                      ? '챌린지 완료'
                      : '진행 중'}
                  </Text>
                </View>

                {isPhotoChecklist ? (
                  <PhotoChecklist
                    challengeId={challenge.challengeId}
                    items={photoItems}
                    onRefresh={() =>
                      loadChallenge(false)
                    }
                  />
                ) : (
                  <>
                    {revealError && (
                      <View className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                        <Text className="font-pretendard text-[13px] text-red-600">
                          {revealError}
                        </Text>
                      </View>
                    )}

                    {revealingRegionId !== null && (
                      <View className="flex-row items-center gap-2">
                        <ActivityIndicator
                          size="small"
                          color="#397FC2"
                        />

                        <Text className="font-pretendard text-[12px] text-text-secondary">
                          지역을 공개하는 중이에요.
                        </Text>
                      </View>
                    )}

                    <ScratchMap
                      mapTemplate={challenge.mapTemplate}
                      regions={challenge.regions ?? []}
                      onRevealRegion={
                        handleRevealRegion
                      }
                      revealingRegionId={
                        revealingRegionId
                      }
                    />
                  </>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </AppShell>
  );
}