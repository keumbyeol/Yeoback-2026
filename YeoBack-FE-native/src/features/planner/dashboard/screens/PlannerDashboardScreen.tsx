
import React, {
  useCallback,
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
  getPlanner,
  type PlannerWithDetails,
} from '@/api/planner';

import {
  getPlannerMembers,
  type PlannerMember,
} from '@/api/companion';

import {
  getChecklist,
  createChecklist,
  updateChecklist,
  deleteChecklist,
  type Checklist,
} from '@/api/checklist';

import {
  getPlannerActivities,
  type PlannerActivity,
} from '@/api/plannerActivity';

import PlannerOverviewCard from '../components/PlannerOverviewCard';
import PlannerScheduleCard from '../components/PlannerScheduleCard';
import PlannerBudgetCard from '../components/PlannerBudgetCard';
import PlannerMembersCard from '../components/PlannerMembersCard';
import PlannerPlacesCard from '../components/PlannerPlacesCard';
import PlannerChecklistCard from '../components/PlannerChecklistCard';
import PlannerActivityCard from '../components/PlannerActivityCard';

const CARD_GAP = 18;
const MAX_CONTENT_WIDTH = 1320;
const DESKTOP_BREAKPOINT = 820;

type Props = {
  plannerId: number;
};

export default function PlannerDashboardScreen({
  plannerId,
}: Props) {
  const { width: windowWidth } = useWindowDimensions();

  const [contentWidth, setContentWidth] = useState(0);

  const [planner, setPlanner] =
    useState<PlannerWithDetails | null>(null);

  const [members, setMembers] =
    useState<PlannerMember[]>([]);

  const [items, setItems] =
    useState<Checklist[]>([]);

  const [activities, setActivities] =
    useState<PlannerActivity[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const load = useCallback(
    async (refresh = false) => {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const results = await Promise.allSettled([
          getPlanner(plannerId),
          getPlannerMembers(plannerId),
          getChecklist(plannerId),
          getPlannerActivities(plannerId, 10),
        ] as const);

        if (results[0].status === 'rejected') {
          throw results[0].reason;
        }

        setPlanner(results[0].value);

        setMembers(
          results[1].status === 'fulfilled'
            ? results[1].value
            : [],
        );

        setItems(
          results[2].status === 'fulfilled'
            ? results[2].value
            : [],
        );

        setActivities(
          results[3].status === 'fulfilled'
            ? results[3].value
            : [],
        );

        for (let i = 1; i < results.length; i++) {
          if (results[i].status === 'rejected') {
            console.warn(
              '플래너 대시보드 일부 데이터 조회 실패:',
              results[i],
            );
          }
        }
      } catch (e) {
        console.error(
          '플래너 대시보드 조회 실패:',
          e,
        );

        setError(
          '플래너 정보를 불러오지 못했어요.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [plannerId],
  );

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const reloadChecklist = useCallback(async () => {
    const data = await getChecklist(plannerId);
    setItems(data);
  }, [plannerId]);

  const onAdd = useCallback(
    async (content: string) => {
      await createChecklist(plannerId, content);
      await reloadChecklist();
    },
    [plannerId, reloadChecklist],
  );

  const onUpdate = useCallback(
    async (
      checklistId: number,
      patch: {
        content?: string;
        checked?: boolean;
      },
    ) => {
      await updateChecklist(
        plannerId,
        checklistId,
        patch,
      );

      await reloadChecklist();
    },
    [plannerId, reloadChecklist],
  );

  const onDelete = useCallback(
    async (checklistId: number) => {
      await deleteChecklist(
        plannerId,
        checklistId,
      );

      await reloadChecklist();
    },
    [plannerId, reloadChecklist],
  );

  const horizontalPadding = windowWidth < 768 ? 16 : 30;

  const actualWidth =
    contentWidth || windowWidth - horizontalPadding * 2;

  const twoColumns =
    actualWidth >= DESKTOP_BREAKPOINT;

  const leftColumnWidth =
    (actualWidth - CARD_GAP) * 0.52;

  const rightColumnWidth =
    (actualWidth - CARD_GAP) * 0.48;

  const overviewCard = (
    <PlannerOverviewCard planner={planner!} />
  );

  const scheduleCard = (
    <PlannerScheduleCard
      planner={planner!}
      details={planner?.details ?? []}
    />
  );

  const budgetCard = (
    <PlannerBudgetCard
      planner={planner!}
      expenses={planner?.expenses ?? []}
      details={planner?.details ?? []}
    />
  );

  const membersCard = (
    <PlannerMembersCard members={members} />
  );

  const placesCard = (
    <PlannerPlacesCard
      details={planner?.details ?? []}
    />
  );

  const checklistCard = (
    <PlannerChecklistCard
      items={items}
      onAdd={onAdd}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  );

  const activityCard = (
    <PlannerActivityCard
      activities={activities}
    />
  );

  return (
    <ScrollView
      className="flex-1 bg-background"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: horizontalPadding,
        paddingTop: 28,
        paddingBottom: 64,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void load(true)}
          tintColor="#6A9DD2"
        />
      }
    >
      <View
        className="w-full self-center"
        style={{
          maxWidth: MAX_CONTENT_WIDTH,
          gap: 24,
        }}
        onLayout={(event) => {
          const nextWidth =
            event.nativeEvent.layout.width;

          setContentWidth((previous) =>
            Math.abs(previous - nextWidth) > 1
              ? nextWidth
              : previous,
          );
        }}
      >
        <View style={{ gap: 14 }}>
          <View
            className="flex-row items-center"
            style={{ gap: 12 }}
          >
            <View
              className="h-12 w-12 items-center justify-center rounded-2xl"
              style={{ backgroundColor: '#EAF3FF' }}
            >
              <Ionicons
                name="grid-outline"
                size={23}
                color="#397FC2"
              />
            </View>

            <View className="min-w-0 flex-1" style={{ gap: 4 }}>
              <Text className="font-pretendard-bold text-[25px] text-text">
                플래너 대시보드
              </Text>

              <Text className="font-pretendard-regular text-[13px] text-text-secondary">
                여행의 모든 준비 상황을 한눈에 확인해 보세요.
              </Text>
            </View>
          </View>

          <View
            className="h-[1px] w-full"
            style={{ backgroundColor: '#E5ECF4' }}
          />
        </View>

        {error ? (
          <Pressable
            onPress={() => void load()}
            className="rounded-xl border border-border-light bg-surface p-4"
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
        ) : planner ? (
          twoColumns ? (
            <View
              className="flex-row items-start"
              style={{ gap: CARD_GAP }}
            >
              <View
                style={{
                  width: leftColumnWidth,
                  gap: CARD_GAP,
                }}
              >
                {overviewCard}
                {budgetCard}
                {checklistCard}
              </View>

              <View
                style={{
                  width: rightColumnWidth,
                  gap: CARD_GAP,
                }}
              >
                {scheduleCard}
                {placesCard}
                {membersCard}
                {activityCard}
              </View>
            </View>
          ) : (
            <View style={{ gap: CARD_GAP }}>
              {overviewCard}
              {scheduleCard}
              {budgetCard}
              {placesCard}
              {membersCard}
              {checklistCard}
              {activityCard}
            </View>
          )
        ) : null}
      </View>
    </ScrollView>
  );
}
