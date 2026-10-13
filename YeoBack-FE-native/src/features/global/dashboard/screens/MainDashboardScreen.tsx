
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import {
  getMyPlanners,
  getPlanner,
  type Planner,
  type PlannerDetail,
} from '@/api/planner';

import {
  getPlannerMembers,
  type PlannerMember,
} from '@/api/companion';

import DashboardStats from '../components/DashboardStats';
import UpcomingTripCard from '../components/UpcomingTripCard';
import TripStatusChart from '../components/TripStatusChart';
import TravelFootprintCard from '../components/TravelFootprintCard';
import TripPreparationCard from '../components/TripPreparationCard';
import TravelPreferenceCard from '../components/TravelPreferenceCard';
import RecentPlannerCard from '../components/RecentPlannerCard';
import CreatePlannerCard from '../components/CreatePlannerCard';

type Props = {
  onOpenPlanner: (planner: Planner) => void;
  onViewAllPlanners: () => void;
  onCreatePlanner: () => void;
};

const CARD_GAP = 16;
const SECTION_GAP = 18;
const MAX_CONTENT_WIDTH = 1440;

function todayString() {
  const d = new Date();

  return `${d.getFullYear()}-${String(
    d.getMonth() + 1,
  ).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function MainDashboardScreen({
  onOpenPlanner,
  onViewAllPlanners,
  onCreatePlanner,
}: Props) {
  const { width: windowWidth } = useWindowDimensions();

  const [contentWidth, setContentWidth] = useState(0);

  const [planners, setPlanners] = useState<Planner[]>([]);

  const [membersByPlanner, setMembersByPlanner] = useState<
    Record<number, PlannerMember[]>
  >({});

  const [sharedTripCount, setSharedTripCount] = useState(0);

  const [details, setDetails] = useState<PlannerDetail[]>();

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const upcomingTrip = useMemo(() => {
    const today = todayString();

    return (
      planners
        .filter(
          (planner) =>
            planner.startDate &&
            planner.startDate > today,
        )
        .sort(
          (a, b) =>
            a.startDate.localeCompare(b.startDate),
        )[0] ?? null
    );
  }, [planners]);

  const load = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const allPlanners = await getMyPlanners();

      const uniquePlanners = [
        ...new Map(
          allPlanners.map((planner) => [
            planner.plannerId,
            planner,
          ]),
        ).values(),
      ];

      setPlanners(uniquePlanners);

      const membersResults = await Promise.allSettled(
        uniquePlanners.map((planner) =>
          getPlannerMembers(planner.plannerId),
        ),
      );

      const nextMembersByPlanner: Record<
        number,
        PlannerMember[]
      > = {};

      let nextSharedTripCount = 0;

      membersResults.forEach((result, index) => {
        const planner = uniquePlanners[index];

        if (!planner) {
          return;
        }

        const plannerId = planner.plannerId;

        if (result.status === 'fulfilled') {
          const members = Array.isArray(result.value)
            ? result.value
            : [];

          nextMembersByPlanner[plannerId] = members;

          if (members.length >= 2) {
            nextSharedTripCount += 1;
          }
        } else {
          nextMembersByPlanner[plannerId] = [];

          console.warn(
            `플래너 ${plannerId} 멤버 조회 실패:`,
            result.reason,
          );
        }
      });

      setMembersByPlanner(nextMembersByPlanner);
      setSharedTripCount(nextSharedTripCount);
    } catch (e) {
      console.error(
        '대시보드 여행 조회 실패:',
        e,
      );

      setError(
        '여행 정보를 불러오지 못했어요. 다시 시도해 주세요.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    let cancelled = false;

    setDetails(undefined);

    if (!upcomingTrip) {
      setDetailsLoading(false);
      return;
    }

    setDetailsLoading(true);

    getPlanner(upcomingTrip.plannerId)
      .then((result) => {
        if (!cancelled) {
          setDetails(result.details ?? []);
        }
      })
      .catch((e) => {
        console.error(
          '다가오는 여행 상세 조회 실패:',
          e,
        );

        if (!cancelled) {
          setDetails(undefined);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDetailsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [upcomingTrip?.plannerId]);

  const actualWidth = contentWidth || windowWidth - 48;

  const twoColumns = actualWidth >= 820;

  const halfWidth = twoColumns
    ? (actualWidth - CARD_GAP) / 2
    : actualWidth;

  const leftColumn = (
    <View style={{ gap: CARD_GAP }}>
      <UpcomingTripCard
        planner={upcomingTrip}
        onPress={onOpenPlanner}
      />

      <TravelFootprintCard
        planners={planners}
      />

      <TravelPreferenceCard
        title="자주 선택한 여행 테마"
        planners={planners}
        type="theme"
      />

      <RecentPlannerCard
        planners={planners}
        membersByPlanner={membersByPlanner}
        onPress={onOpenPlanner}
        onViewAll={onViewAllPlanners}
      />
    </View>
  );

  const rightColumn = (
    <View style={{ gap: CARD_GAP }}>
      <TripStatusChart
        planners={planners}
      />

      <TripPreparationCard
        planner={upcomingTrip}
        details={details}
        loading={detailsLoading}
        onPress={onOpenPlanner}
      />

      <TravelPreferenceCard
        title="자주 같이 가는 일행 유형"
        planners={planners}
        type="companion"
      />

      <CreatePlannerCard
        onPress={onCreatePlanner}
      />
    </View>
  );

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 24,
        paddingBottom: 60,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void load(true)}
        />
      }
    >
      <View
        className="w-full self-center"
        style={{
          maxWidth: MAX_CONTENT_WIDTH,
          gap: SECTION_GAP,
        }}
        onLayout={(event) => {
          const next = event.nativeEvent.layout.width;

          setContentWidth((old) =>
            Math.abs(old - next) > 1
              ? next
              : old,
          );
        }}
      >
        <View
          className="flex-row flex-wrap items-center justify-between"
          style={{ gap: 12 }}
        >
          <View
            style={{
              flex: 1,
              minWidth: 200,
              gap: 5,
            }}
          >
            <Text className="font-pretendard-bold text-3xl text-text">
              나의 여행 한눈에 보기
            </Text>

            <Text className="font-pretendard-regular text-sm text-text-secondary">
              다음 여행을 준비하고, 지금까지의 기록을 돌아보세요.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onViewAllPlanners}
            className="flex-row items-center rounded-button border border-border bg-surface px-4 py-3"
            style={{ gap: 7 }}
          >
            <Ionicons
              name="list-outline"
              size={18}
              color="#397FC2"
            />

            <Text className="font-pretendard-medium text-sm text-primary-dark">
              여행 목록
            </Text>
          </Pressable>
        </View>

        {error ? (
          <Pressable
            onPress={() => void load()}
            className="rounded-card border border-border bg-surface p-4"
          >
            <Text className="font-pretendard-medium text-sm text-text">
              {error} 다시 시도 →
            </Text>
          </Pressable>
        ) : null}

        {loading ? (
          <View
            className="items-center justify-center py-20"
            style={{ gap: 12 }}
          >
            <ActivityIndicator
              size="large"
              color="#6A9DD2"
            />

            <Text className="font-pretendard-regular text-sm text-text-secondary">
              대시보드를 불러오는 중...
            </Text>
          </View>
        ) : (
          <>
            <DashboardStats
              planners={planners}
              sharedTripCount={sharedTripCount}
            />

            {twoColumns ? (
              <View
                className="flex-row items-start"
                style={{ gap: CARD_GAP }}
              >
                <View
                  style={{
                    width: halfWidth,
                  }}
                >
                  {leftColumn}
                </View>

                <View
                  style={{
                    width: halfWidth,
                  }}
                >
                  {rightColumn}
                </View>
              </View>
            ) : (
              <View style={{ gap: CARD_GAP }}>
                <UpcomingTripCard
                  planner={upcomingTrip}
                  onPress={onOpenPlanner}
                />

                <TripStatusChart
                  planners={planners}
                />

                <TravelFootprintCard
                  planners={planners}
                />

                <TripPreparationCard
                  planner={upcomingTrip}
                  details={details}
                  loading={detailsLoading}
                  onPress={onOpenPlanner}
                />

                <TravelPreferenceCard
                  title="자주 선택한 여행 테마"
                  planners={planners}
                  type="theme"
                />

                <TravelPreferenceCard
                  title="자주 같이 가는 일행 유형"
                  planners={planners}
                  type="companion"
                />

                <RecentPlannerCard
                  planners={planners}
                  membersByPlanner={membersByPlanner}
                  onPress={onOpenPlanner}
                  onViewAll={onViewAllPlanners}
                />

                <CreatePlannerCard
                  onPress={onCreatePlanner}
                />
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

export default MainDashboardScreen;
