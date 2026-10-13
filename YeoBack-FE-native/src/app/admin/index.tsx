
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Users,
  CalendarDays,
  MapPin,
  Trophy,
  UtensilsCrossed,
  BedDouble,
  Landmark,
  RefreshCw,
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
  CirclePause,
  LayoutDashboard,
} from 'lucide-react-native';

import {
  getAdminDashboard,
  type AdminDashboardResponse,
} from '@/api/admin';

const COLORS = {
  primary: '#79AFFF',
  secondary: '#C1CDDE',
  muted: '#91A2BB',
  green: '#57C6A2',
  yellow: '#F0C36D',
  purple: '#A18BF0',
};

type StatCardProps = {
  label: string;
  value: number;
  icon: typeof Users;
  color: string;
  description: string;
  loading?: boolean;
};

function formatNumber(value: number) {
  return value.toLocaleString('ko-KR');
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  description,
  loading = false,
}: StatCardProps) {
  return (
    <View className="flex-1 rounded-xl border border-admin-border bg-admin-surface p-5">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
            {label}
          </Text>

          <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
            {loading ? '—' : formatNumber(value)}
          </Text>
        </View>

        <View className="h-11 w-11 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated">
          <Icon size={21} color={color} strokeWidth={1.8} />
        </View>
      </View>

      <Text className="mt-4 font-pretendard text-[12px] text-admin-muted">
        {description}
      </Text>
    </View>
  );
}

type DetailRowProps = {
  label: string;
  value: number;
  icon: typeof MapPin;
  color: string;
  total?: number;
  loading?: boolean;
};

function DetailRow({
  label,
  value,
  icon: Icon,
  color,
  total,
  loading = false,
}: DetailRowProps) {
  const percent =
    total && total > 0
      ? Math.min(100, (value / total) * 100)
      : 0;

  return (
    <View className="mb-5">
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Icon size={17} color={color} strokeWidth={1.8} />

          <Text className="ml-3 font-pretendard-medium text-[13px] text-admin-secondary">
            {label}
          </Text>
        </View>

        <Text className="font-pretendard-semibold text-[15px] text-admin-text">
          {loading ? '—' : formatNumber(value)}
        </Text>
      </View>

      {total !== undefined ? (
        <View className="h-1.5 overflow-hidden rounded-full bg-admin-elevated">
          <View
            className="h-full rounded-full"
            style={{
              width: `${percent}%`,
              backgroundColor: color,
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

type QuickLinkProps = {
  title: string;
  description: string;
  icon: typeof Users;
  color: string;
  onPress: () => void;
};

function QuickLink({
  title,
  description,
  icon: Icon,
  color,
  onPress,
}: QuickLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center rounded-lg border border-admin-border bg-admin-surface px-4 py-4 active:bg-admin-hover"
    >
      <View className="h-11 w-11 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated">
        <Icon size={20} color={color} strokeWidth={1.8} />
      </View>

      <View className="ml-4 flex-1">
        <Text className="font-pretendard-semibold text-[14px] text-admin-text">
          {title}
        </Text>

        <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
          {description}
        </Text>
      </View>

      <ChevronRight
        size={17}
        color={COLORS.muted}
        strokeWidth={1.8}
      />
    </Pressable>
  );
}

const EMPTY_DASHBOARD: AdminDashboardResponse = {
  totalUsers: 0,
  totalPlanners: 0,
  totalPlaces: 0,
  totalRestaurants: 0,
  totalAccommodations: 0,
  totalChallenges: 0,
  activeChallenges: 0,
};

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [dashboard, setDashboard] =
    useState<AdminDashboardResponse>(EMPTY_DASHBOARD);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDesktop = width >= 768;
  const isWide = width >= 1150;
  const isCompact = width < 650;

  const contentWidth = isDesktop ? width - 248 : width;
  const horizontalPadding = isCompact ? 20 : 32;
  const availableWidth = Math.max(
    0,
    contentWidth - horizontalPadding * 2
  );

  const cardColumns = isWide
    ? 4
    : availableWidth >= 480
      ? 2
      : 1;

  const cardGap = 16;
  const cardWidth = Math.max(
    0,
    (Math.min(availableWidth, 1440) -
      cardGap * (cardColumns - 1)) /
      cardColumns
  );

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const { data } = await getAdminDashboard();

        setDashboard(data);
      } catch (err) {
        console.error('관리자 대시보드 조회 실패:', err);
        setError('대시보드 정보를 불러오지 못했습니다.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const totalTravelContents =
    dashboard.totalPlaces +
    dashboard.totalRestaurants +
    dashboard.totalAccommodations;

  const inactiveChallenges = Math.max(
    0,
    dashboard.totalChallenges - dashboard.activeChallenges
  );

  const statCards = [
    {
      label: '전체 회원',
      value: dashboard.totalUsers,
      icon: Users,
      color: COLORS.primary,
      description: '서비스에 가입한 전체 회원',
    },
    {
      label: '전체 플래너',
      value: dashboard.totalPlanners,
      icon: CalendarDays,
      color: COLORS.green,
      description: '사용자가 생성한 여행 플래너',
    },
    {
      label: '전체 여행지',
      value: totalTravelContents,
      icon: MapPin,
      color: COLORS.yellow,
      description: '관광지 · 음식점 · 숙소 합계',
    },
    {
      label: '전체 챌린지',
      value: dashboard.totalChallenges,
      icon: Trophy,
      color: COLORS.purple,
      description: '등록된 모든 챌린지',
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-admin-background"
      contentContainerStyle={{
        paddingHorizontal: horizontalPadding,
        paddingTop: 30,
        paddingBottom: 60,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View
        className="w-full self-center"
        style={{ maxWidth: 1440 }}
      >
        <View
          className={`mb-8 ${
            isCompact
              ? 'gap-4'
              : 'flex-row items-center justify-between'
          }`}
        >
          <View>
            <View className="mb-2 flex-row items-center">
              <LayoutDashboard
                size={15}
                color={COLORS.primary}
                strokeWidth={1.8}
              />

              <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-primary">
                OVERVIEW
              </Text>
            </View>

            <Text className="font-pretendard-semibold text-[26px] text-admin-text">
              관리자 대시보드
            </Text>

            <Text className="mt-2 font-pretendard text-[13px] text-admin-muted">
              여백 서비스의 전체 운영 현황을 확인하세요.
            </Text>
          </View>

          <Pressable
            onPress={() => void loadDashboard(true)}
            disabled={loading || refreshing}
            className="flex-row items-center justify-center self-start rounded-lg border border-admin-border bg-admin-surface px-4 py-3 active:bg-admin-hover"
            style={{
              opacity: loading || refreshing ? 0.6 : 1,
            }}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={COLORS.primary}
              />
            ) : (
              <RefreshCw
                size={16}
                color={COLORS.secondary}
                strokeWidth={1.8}
              />
            )}

            <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-secondary">
              {refreshing ? '새로고침 중' : '새로고침'}
            </Text>
          </Pressable>
        </View>

        {error ? (
          <View className="mb-6 rounded-lg border border-admin-error bg-admin-elevated px-4 py-4">
            <Text className="font-pretendard text-[13px] text-admin-error">
              {error}
            </Text>
          </View>
        ) : null}

        {loading ? (
          <View className="mb-5 flex-row items-center">
            <ActivityIndicator
              size="small"
              color={COLORS.primary}
            />

            <Text className="ml-3 font-pretendard text-[12px] text-admin-muted">
              운영 현황을 불러오는 중입니다.
            </Text>
          </View>
        ) : null}

        <View
          className="mb-8 flex-row flex-wrap"
          style={{ gap: cardGap }}
        >
          {statCards.map((card) => (
            <View
              key={card.label}
              style={{
                width: cardWidth,
              }}
            >
              <StatCard
                {...card}
                loading={loading}
              />
            </View>
          ))}
        </View>

        <View
          className={isWide ? 'flex-row' : ''}
          style={{ gap: 20 }}
        >
          <View
            className="rounded-xl border border-admin-border bg-admin-surface p-6"
            style={{
              flex: isWide ? 1 : undefined,
            }}
          >
            <View className="mb-7 flex-row items-center justify-between">
              <View>
                <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                  여행지 등록 현황
                </Text>

                <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                  유형별 등록된 여행지 데이터
                </Text>
              </View>

              <Landmark
                size={19}
                color={COLORS.muted}
                strokeWidth={1.7}
              />
            </View>

            <DetailRow
              label="관광지"
              value={dashboard.totalPlaces}
              total={totalTravelContents}
              icon={Landmark}
              color={COLORS.primary}
              loading={loading}
            />

            <DetailRow
              label="음식점"
              value={dashboard.totalRestaurants}
              total={totalTravelContents}
              icon={UtensilsCrossed}
              color={COLORS.green}
              loading={loading}
            />

            <DetailRow
              label="숙소"
              value={dashboard.totalAccommodations}
              total={totalTravelContents}
              icon={BedDouble}
              color={COLORS.yellow}
              loading={loading}
            />

            <View className="mt-2 flex-row items-center justify-between border-t border-admin-border pt-5">
              <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                전체 등록 데이터
              </Text>

              <Text className="font-pretendard-semibold text-[19px] text-admin-text">
                {loading
                  ? '—'
                  : formatNumber(totalTravelContents)}
              </Text>
            </View>
          </View>

          <View
            className="rounded-xl border border-admin-border bg-admin-surface p-6"
            style={{
              flex: isWide ? 1 : undefined,
            }}
          >
            <View className="mb-7 flex-row items-center justify-between">
              <View>
                <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                  챌린지 운영 현황
                </Text>

                <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                  활성화 및 비활성화 상태
                </Text>
              </View>

              <Trophy
                size={19}
                color={COLORS.muted}
                strokeWidth={1.7}
              />
            </View>

            <DetailRow
              label="활성 챌린지"
              value={dashboard.activeChallenges}
              total={dashboard.totalChallenges}
              icon={CheckCircle2}
              color={COLORS.green}
              loading={loading}
            />

            <DetailRow
              label="비활성 챌린지"
              value={inactiveChallenges}
              total={dashboard.totalChallenges}
              icon={CirclePause}
              color={COLORS.yellow}
              loading={loading}
            />

            <View className="mt-5 rounded-lg border border-admin-border bg-admin-elevated p-4">
              <Text className="font-pretendard text-[12px] text-admin-muted">
                현재 운영 중인 챌린지
              </Text>

              <View className="mt-2 flex-row items-end">
                <Text className="font-pretendard-semibold text-[29px] text-admin-primary">
                  {loading
                    ? '—'
                    : formatNumber(dashboard.activeChallenges)}
                </Text>

                <Text className="mb-1 ml-2 font-pretendard text-[12px] text-admin-secondary">
                  개
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="mt-9">
          <View className="mb-5 flex-row items-center justify-between">
            <View>
              <Text className="font-pretendard-semibold text-[17px] text-admin-text">
                빠른 관리
              </Text>

              <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                주요 관리 메뉴로 바로 이동할 수 있습니다.
              </Text>
            </View>

            <ArrowUpRight
              size={19}
              color={COLORS.muted}
              strokeWidth={1.7}
            />
          </View>

          <View
            className={isWide ? 'flex-row' : ''}
            style={{ gap: 12 }}
          >
            <View style={{ flex: 1 }}>
              <QuickLink
                title="회원 관리"
                description="가입 회원 정보 확인"
                icon={Users}
                color={COLORS.primary}
                onPress={() =>
                  router.push('/admin/users' as '/admin')
                }
              />
            </View>

            <View style={{ flex: 1 }}>
              <QuickLink
                title="여행지 관리"
                description="관광지 · 음식점 · 숙소 관리"
                icon={MapPin}
                color={COLORS.green}
                onPress={() =>
                  router.push('/admin/places' as '/admin')
                }
              />
            </View>

            <View style={{ flex: 1 }}>
              <QuickLink
                title="챌린지 관리"
                description="챌린지 등록 및 운영"
                icon={Trophy}
                color={COLORS.purple}
                onPress={() =>
                  router.push('/admin/challenges' as '/admin')
                }
              />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
