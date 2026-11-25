import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';
import { router } from 'expo-router';

import { apiClient } from '@/api/client';

import type {
  ChallengeSummary as ChallengeApiSummary,
} from '@/api/challenge';

import { AppShell } from '@/common/components/layout/AppShell';

import {
  ChallengeCard,
  type ChallengeCardData,
} from '@/features/global/challenge/components/ChallengeCard';

import {
  ChallengeSummary,
  type ChallengeSummaryData,
} from '@/features/global/challenge/components/ChallengeSummary';

type ChallengeFilter = 'ALL' | 'IN_PROGRESS';

const FILTER_LABEL: Record<ChallengeFilter, string> = {
  ALL: '전체',
  IN_PROGRESS: '진행 중',
};

function isInProgress(challenge: ChallengeApiSummary): boolean {
  return !challenge.completed && challenge.revealedCount > 0;
}

function toCardData(
  challenge: ChallengeApiSummary
): ChallengeCardData {
  const status: ChallengeCardData['status'] = challenge.completed
    ? 'COMPLETED'
    : isInProgress(challenge)
      ? 'IN_PROGRESS'
      : 'NOT_STARTED';

  return {
    challengeId: challenge.challengeId,
    title: challenge.title,
    description: challenge.description,
    coverImageUrl: challenge.coverImageUrl,

    // 사진 인증형과 지도형을 구분하기 위한 필드
    challengeType: challenge.challengeType,

    targetCount: challenge.targetCount,
    revealedCount: challenge.revealedCount,
    status,
  };
}

export default function ChallengeScreen() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [challenges, setChallenges] = useState<
    ChallengeApiSummary[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<ChallengeFilter>('ALL');
  const [filterOpen, setFilterOpen] = useState(false);

  const loadChallenges = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const response = await apiClient.get<
        ChallengeApiSummary[]
      >('/api/challenges');

      setChallenges(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error('챌린지 목록 조회 실패:', err);
      setError('챌린지 목록을 불러오지 못했어요.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadChallenges();
  }, [loadChallenges]);

  const summary = useMemo<ChallengeSummaryData>(() => {
    const inProgressCount =
      challenges.filter(isInProgress).length;

    const completedCount = challenges.filter(
      (challenge) => challenge.completed
    ).length;

    return {
      inProgressCount,
      completedCount,
      earnedBadgeCount: completedCount,
    };
  }, [challenges]);

  const filteredChallenges = useMemo(() => {
    const filtered =
      filter === 'IN_PROGRESS'
        ? challenges.filter(isInProgress)
        : challenges;

    return filtered.map(toCardData);
  }, [challenges, filter]);

  const handleFilterChange = (
    nextFilter: ChallengeFilter
  ) => {
    setFilter(nextFilter);
    setFilterOpen(false);
  };

  const handleChallengePress = (challengeId: number) => {
    router.push({
      pathname: '/global/challenge/detail',
      params: {
        challengeId: String(challengeId),
      },
    });
  };

  return (
    <AppShell
      activeRoute="/global/challenge"
      flexContent
    >
      <ScrollView
        className="min-w-0 flex-1 bg-background"
        contentContainerStyle={{
          paddingTop: isMobile ? 20 : 32,
          paddingHorizontal: isMobile ? 16 : 32,
          paddingBottom: 48,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          className="w-full self-center gap-7"
          style={{ maxWidth: 1200 }}
        >
          <View className="gap-2">
            <Text className="font-nanum text-[32px] text-text">
              여행 챌린지
            </Text>

            <Text className="font-pretendard text-[15px] text-text-secondary">
              여행의 발자취를 하나씩 채우고 나만의 지도를 완성해 보세요.
            </Text>
          </View>

          {loading ? (
            <View className="min-h-[300px] items-center justify-center gap-3">
              <ActivityIndicator
                size="large"
                color="#6A9DD2"
              />

              <Text className="font-pretendard text-[13px] text-text-secondary">
                챌린지를 불러오는 중이에요.
              </Text>
            </View>
          ) : error ? (
            <View className="min-h-[240px] items-center justify-center gap-4 rounded-card border border-border bg-white p-6">
              <Text className="font-pretendard-medium text-[15px] text-text">
                {error}
              </Text>

              <Pressable
                onPress={() => void loadChallenges()}
                className="rounded-button bg-primary px-5 py-3"
              >
                <Text className="font-pretendard-semibold text-[13px] text-white">
                  다시 시도
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <ChallengeSummary summary={summary} />

              <View className="gap-4">
                <View className="z-20 flex-row items-center justify-between gap-3">
                  <View className="flex-row items-center gap-2">
                    <Text className="font-pretendard-semibold text-[20px] text-text">
                      챌린지 목록
                    </Text>

                    <Text className="font-pretendard-medium text-[13px] text-text-muted">
                      {filteredChallenges.length}
                    </Text>
                  </View>

                  <View className="relative z-30">
                    <Pressable
                      onPress={() =>
                        setFilterOpen((current) => !current)
                      }
                      accessibilityRole="button"
                      accessibilityLabel="챌린지 목록 필터"
                      accessibilityState={{
                        expanded: filterOpen,
                      }}
                      className={`h-[38px] min-w-[130px] flex-row items-center justify-between gap-3 rounded-xl border bg-white px-3.5 ${
                        filterOpen
                          ? 'border-primary'
                          : 'border-border'
                      }`}
                    >
                      <Text className="font-pretendard-medium text-[13px] text-text">
                        {FILTER_LABEL[filter]}
                      </Text>

                      <ChevronDown
                        size={16}
                        color="#60748A"
                        style={{
                          transform: [
                            {
                              rotate: filterOpen
                                ? '180deg'
                                : '0deg',
                            },
                          ],
                        }}
                      />
                    </Pressable>

                    {filterOpen && (
                      <View
                        className="absolute right-0 top-[44px] min-w-[130px] overflow-hidden rounded-xl border border-border bg-white shadow-panel"
                        style={{ elevation: 8 }}
                      >
                        {(
                          [
                            'ALL',
                            'IN_PROGRESS',
                          ] as ChallengeFilter[]
                        ).map((option) => {
                          const selected =
                            filter === option;

                          return (
                            <Pressable
                              key={option}
                              onPress={() =>
                                handleFilterChange(option)
                              }
                              className={`min-h-[40px] flex-row items-center justify-between gap-3 px-3.5 py-2.5 ${
                                selected
                                  ? 'bg-background-blue'
                                  : 'bg-white'
                              }`}
                            >
                              <Text
                                className={`font-pretendard-medium text-[13px] ${
                                  selected
                                    ? 'text-primary-deep'
                                    : 'text-text'
                                }`}
                              >
                                {FILTER_LABEL[option]}
                              </Text>

                              {selected && (
                                <Check
                                  size={15}
                                  color="#397FC2"
                                />
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  </View>
                </View>

                {filteredChallenges.length === 0 ? (
                  <View className="min-h-[220px] items-center justify-center gap-2 rounded-card border border-border bg-white px-5 py-10">
                    <Text className="font-pretendard-semibold text-[16px] text-text">
                      {filter === 'IN_PROGRESS'
                        ? '진행 중인 챌린지가 없어요.'
                        : '등록된 챌린지가 없어요.'}
                    </Text>

                    <Text className="text-center font-pretendard text-[13px] text-text-secondary">
                      {filter === 'IN_PROGRESS'
                        ? '전체 챌린지에서 새로운 여행 챌린지를 확인해 보세요.'
                        : '새로운 챌린지가 등록되면 이곳에 표시돼요.'}
                    </Text>

                    {filter === 'IN_PROGRESS' && (
                      <Pressable
                        onPress={() =>
                          handleFilterChange('ALL')
                        }
                        className="mt-2 rounded-button bg-primary px-5 py-2.5"
                      >
                        <Text className="font-pretendard-semibold text-[13px] text-white">
                          전체 챌린지 보기
                        </Text>
                      </Pressable>
                    )}
                  </View>
                ) : (
                  <View className="flex-row flex-wrap gap-5">
                    {filteredChallenges.map(
                      (challenge) => (
                        <View
                          key={challenge.challengeId}
                          className="min-w-0"
                          style={{
                            width: isMobile
                              ? '100%'
                              : '48%',
                          }}
                        >
                          <ChallengeCard
                            challenge={challenge}
                            onPress={
                              handleChallengePress
                            }
                          />
                        </View>
                      )
                    )}
                  </View>
                )}

                <Pressable
                  onPress={() =>
                    void loadChallenges(true)
                  }
                  disabled={refreshing}
                  className="self-center px-4 py-2"
                >
                  <Text className="font-pretendard-medium text-[12px] text-text-muted">
                    {refreshing
                      ? '새로고침 중...'
                      : '목록 새로고침'}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </AppShell>
  );
}