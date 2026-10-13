
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Mail,
  RefreshCw,
  Search,
  Shield,
  UserRound,
  Users,
  X,
} from 'lucide-react-native';

import {
  getAdminUsers,
  getAdminUserDetail,
  type AdminUserDetail,
  type AdminUserItem,
  type AdminUserRoleFilter,
} from '@/api/admin';

const COLORS = {
  primary: '#79AFFF',
  secondary: '#C1CDDE',
  muted: '#91A2BB',
  success: '#57C6A2',
  warning: '#F0C36D',
  error: '#F18C97',
};

const PAGE_SIZE = 20;

const ROLE_FILTERS: {
  label: string;
  value: AdminUserRoleFilter;
}[] = [
  { label: '전체 회원', value: 'ALL' },
  { label: '일반 회원', value: 'USER' },
  { label: '관리자', value: 'ADMIN' },
];

function formatDate(value: string | null | undefined) {
  if (!value) return '-';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.replace('T', ' ').slice(0, 16);
  }

  return `${date.getFullYear()}.${String(
    date.getMonth() + 1
  ).padStart(2, '0')}.${String(date.getDate()).padStart(
    2,
    '0'
  )}`;
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return '-';

  return value.replace('T', ' ').slice(0, 19);
}

function formatNumber(value: number) {
  return value.toLocaleString('ko-KR');
}

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  return fallback;
}

function RoleBadge({
  role,
}: {
  role: 'USER' | 'ADMIN';
}) {
  const isAdmin = role === 'ADMIN';

  return (
    <View
      className={`self-start rounded-md border px-2.5 py-1 ${
        isAdmin
          ? 'border-admin-primary bg-admin-primaryMuted'
          : 'border-admin-borderStrong bg-admin-elevated'
      }`}
    >
      <Text
        className={`font-pretendard-medium text-[11px] ${
          isAdmin
            ? 'text-admin-primary'
            : 'text-admin-secondary'
        }`}
      >
        {isAdmin ? '관리자' : '일반 회원'}
      </Text>
    </View>
  );
}

function UserAvatar({
  nickname,
  imageUrl,
  size = 40,
}: {
  nickname: string;
  imageUrl?: string | null;
  size?: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <View
      className="items-center justify-center overflow-hidden rounded-full border border-admin-border bg-admin-elevated"
      style={{ width: size, height: size }}
    >
      {imageUrl && !imageFailed ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: size, height: size }}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Text
          className="font-pretendard-semibold text-admin-primary"
          style={{ fontSize: size * 0.38 }}
        >
          {nickname?.charAt(0) || '?'}
        </Text>
      )}
    </View>
  );
}

function InfoRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof UserRound;
}) {
  return (
    <View className="border-b border-admin-border py-4">
      <View className="mb-2 flex-row items-center">
        <Icon
          size={15}
          color={COLORS.muted}
          strokeWidth={1.8}
        />
        <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-muted">
          {label}
        </Text>
      </View>

      <Text
        className="font-pretendard-medium text-[14px] text-admin-text"
        selectable
      >
        {value || '-'}
      </Text>
    </View>
  );
}

function DetailPanel({
  user,
  loading,
  error,
  onClose,
  onRetry,
  compact,
}: {
  user: AdminUserDetail | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
  compact: boolean;
}) {
  return (
    <View
      className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface"
      style={{
        width: compact ? '100%' : 340,
      }}
    >
      <View className="flex-row items-center justify-between border-b border-admin-border px-5 py-5">
        <View>
          <Text className="font-pretendard-semibold text-[16px] text-admin-text">
            회원 상세 정보
          </Text>
          <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
            회원 정보를 조회할 수 있습니다.
          </Text>
        </View>

        <Pressable
          onPress={onClose}
          className="h-9 w-9 items-center justify-center rounded-lg active:bg-admin-hover"
        >
          <X
            size={19}
            color={COLORS.secondary}
            strokeWidth={1.8}
          />
        </Pressable>
      </View>

      {loading ? (
        <View className="items-center justify-center px-6 py-16">
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
          />
          <Text className="mt-4 font-pretendard text-[12px] text-admin-muted">
            회원 정보를 불러오는 중입니다.
          </Text>
        </View>
      ) : error ? (
        <View className="items-center px-6 py-12">
          <Text className="text-center font-pretendard text-[13px] text-admin-error">
            {error}
          </Text>

          <Pressable
            onPress={onRetry}
            className="mt-5 rounded-lg border border-admin-border bg-admin-elevated px-5 py-3 active:bg-admin-hover"
          >
            <Text className="font-pretendard-medium text-[12px] text-admin-text">
              다시 시도
            </Text>
          </Pressable>
        </View>
      ) : user ? (
        <View className="px-5 pb-6">
          <View className="items-center border-b border-admin-border py-7">
            <UserAvatar
              nickname={user.nickname}
              imageUrl={user.profileImage}
              size={72}
            />

            <Text className="mt-4 font-pretendard-semibold text-[19px] text-admin-text">
              {user.nickname}
            </Text>

            <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
              회원 번호 #{user.userId}
            </Text>

            <View className="mt-3">
              <RoleBadge role={user.role} />
            </View>
          </View>

          <InfoRow
            label="회원 ID"
            value={String(user.userId)}
            icon={UserRound}
          />

          <InfoRow
            label="이메일"
            value={user.email}
            icon={Mail}
          />

          <InfoRow
            label="닉네임"
            value={user.nickname}
            icon={UserRound}
          />

          <InfoRow
            label="가입일"
            value={formatDateTime(user.createdAt)}
            icon={CalendarDays}
          />

          <View className="mt-5 rounded-lg border border-admin-border bg-admin-elevated px-4 py-3">
            <View className="flex-row items-start">
              <Shield
                size={15}
                color={COLORS.primary}
                strokeWidth={1.8}
              />

              <Text className="ml-2 flex-1 font-pretendard text-[12px] leading-5 text-admin-secondary">
                이 화면에서는 회원 정보 조회만 가능합니다.
                회원 정보 수정이나 권한 변경은 지원하지 않습니다.
              </Text>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function AdminUsersScreen() {
  const { width } = useWindowDimensions();

  const isCompact = width < 700;
  const isWide = width >= 1150;

  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [role, setRole] =
    useState<AdminUserRoleFilter>('ALL');
  const [page, setPage] = useState(0);

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedUserId, setSelectedUserId] =
    useState<number | null>(null);
  const [selectedUser, setSelectedUser] =
    useState<AdminUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] =
    useState<string | null>(null);

  const loadUsers = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const { data } = await getAdminUsers({
          keyword,
          role,
          page,
          size: PAGE_SIZE,
        });

        setUsers(data.content ?? []);
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      } catch (err) {
        console.error('관리자 회원 목록 조회 실패:', err);
        setError(
          getErrorMessage(
            err,
            '회원 목록을 불러오지 못했습니다.'
          )
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [keyword, role, page]
  );

  const loadUserDetail = useCallback(
    async (userId: number) => {
      try {
        setDetailLoading(true);
        setDetailError(null);
        setSelectedUser(null);

        const { data } = await getAdminUserDetail(userId);

        setSelectedUser(data);
      } catch (err) {
        console.error('관리자 회원 상세 조회 실패:', err);
        setDetailError(
          getErrorMessage(
            err,
            '회원 상세 정보를 불러오지 못했습니다.'
          )
        );
      } finally {
        setDetailLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const searchUsers = () => {
    setPage(0);
    setKeyword(keywordInput.trim());
  };

  const changeRole = (nextRole: AdminUserRoleFilter) => {
    setRole(nextRole);
    setPage(0);
  };

  const selectUser = (userId: number) => {
    setSelectedUserId(userId);
    void loadUserDetail(userId);
  };

  const closeDetail = () => {
    setSelectedUserId(null);
    setSelectedUser(null);
    setDetailError(null);
  };

  const startIndex =
    totalElements === 0 ? 0 : page * PAGE_SIZE + 1;

  const endIndex = Math.min(
    (page + 1) * PAGE_SIZE,
    totalElements
  );

  const canPrevious = page > 0;
  const canNext = page + 1 < totalPages;

  return (
    <ScrollView
      className="flex-1 bg-admin-background"
      contentContainerStyle={{
        paddingHorizontal: isCompact ? 20 : 32,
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
          className={
            isCompact
              ? 'mb-8 gap-4'
              : 'mb-8 flex-row items-center justify-between'
          }
        >
          <View>
            <View className="mb-2 flex-row items-center">
              <Users
                size={15}
                color={COLORS.primary}
                strokeWidth={1.8}
              />

              <Text className="ml-2 font-pretendard-medium text-[12px] text-admin-primary">
                USER MANAGEMENT
              </Text>
            </View>

            <Text className="font-pretendard-semibold text-[26px] text-admin-text">
              회원 관리
            </Text>

            <Text className="mt-2 font-pretendard text-[13px] text-admin-muted">
              가입한 회원의 정보를 조회하고 검색할 수 있습니다.
            </Text>
          </View>

          <Pressable
            onPress={() => void loadUsers(true)}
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
              새로고침
            </Text>
          </Pressable>
        </View>

        <View className="mb-6 flex-row flex-wrap gap-4">
          <View
            className="min-w-[220px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5"
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                검색된 회원
              </Text>

              <Users
                size={20}
                color={COLORS.primary}
                strokeWidth={1.8}
              />
            </View>

            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
              {loading ? '—' : formatNumber(totalElements)}
            </Text>

            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              현재 검색 및 필터 조건 기준
            </Text>
          </View>

          <View
            className="min-w-[220px] flex-1 rounded-xl border border-admin-border bg-admin-surface p-5"
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-pretendard-medium text-[13px] text-admin-secondary">
                현재 페이지
              </Text>

              <CalendarDays
                size={20}
                color={COLORS.success}
                strokeWidth={1.8}
              />
            </View>

            <Text className="mt-3 font-pretendard-semibold text-[30px] text-admin-text">
              {loading
                ? '—'
                : totalPages === 0
                  ? '0'
                  : String(page + 1)}
              <Text className="font-pretendard text-[14px] text-admin-muted">
                {' / '}
                {totalPages}
              </Text>
            </Text>

            <Text className="mt-3 font-pretendard text-[12px] text-admin-muted">
              페이지당 최대 {PAGE_SIZE}명 표시
            </Text>
          </View>
        </View>

        <View className="mb-5 rounded-xl border border-admin-border bg-admin-surface p-5">
          <Text className="mb-4 font-pretendard-semibold text-[15px] text-admin-text">
            회원 검색
          </Text>

          <View
            className={
              isCompact ? 'gap-3' : 'flex-row items-center gap-3'
            }
          >
            <View className="min-w-0 flex-1 flex-row items-center rounded-lg border border-admin-border bg-admin-background px-4">
              <Search
                size={18}
                color={COLORS.muted}
                strokeWidth={1.8}
              />

              <TextInput
                value={keywordInput}
                onChangeText={setKeywordInput}
                onSubmitEditing={searchUsers}
                placeholder="닉네임 또는 이메일 검색"
                placeholderTextColor={COLORS.muted}
                returnKeyType="search"
                className="ml-3 h-12 min-w-0 flex-1 font-pretendard text-[13px] text-admin-text outline-none"
                style={{
                  color: '#F1F5FB',
                }}
              />

              {keywordInput.length > 0 ? (
                <Pressable
                  onPress={() => setKeywordInput('')}
                  className="p-1"
                >
                  <X
                    size={16}
                    color={COLORS.muted}
                    strokeWidth={1.8}
                  />
                </Pressable>
              ) : null}
            </View>

            <Pressable
              onPress={searchUsers}
              className="h-12 items-center justify-center rounded-lg bg-admin-primary px-7 active:bg-admin-primaryHover"
            >
              <Text className="font-pretendard-semibold text-[13px] text-admin-background">
                검색
              </Text>
            </Pressable>
          </View>

          <View className="mt-5 flex-row flex-wrap gap-2">
            {ROLE_FILTERS.map((filter) => {
              const selected = role === filter.value;

              return (
                <Pressable
                  key={filter.value}
                  onPress={() => changeRole(filter.value)}
                  className={`rounded-lg border px-4 py-2.5 ${
                    selected
                      ? 'border-admin-primary bg-admin-primaryMuted'
                      : 'border-admin-border bg-admin-elevated'
                  }`}
                >
                  <Text
                    className={`font-pretendard-medium text-[12px] ${
                      selected
                        ? 'text-admin-primary'
                        : 'text-admin-secondary'
                    }`}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {error ? (
          <View className="mb-5 rounded-lg border border-admin-error bg-admin-elevated p-4">
            <Text className="font-pretendard text-[13px] text-admin-error">
              {error}
            </Text>

            <Pressable
              onPress={() => void loadUsers()}
              className="mt-3 self-start rounded-lg border border-admin-border px-4 py-2"
            >
              <Text className="font-pretendard-medium text-[12px] text-admin-text">
                다시 시도
              </Text>
            </Pressable>
          </View>
        ) : null}

        {isCompact && selectedUserId !== null ? (
          <View className="mb-5">
            <Pressable
              onPress={closeDetail}
              className="mb-4 flex-row items-center self-start"
            >
              <ArrowLeft
                size={17}
                color={COLORS.secondary}
                strokeWidth={1.8}
              />

              <Text className="ml-2 font-pretendard-medium text-[13px] text-admin-secondary">
                회원 목록으로
              </Text>
            </Pressable>

            <DetailPanel
              user={selectedUser}
              loading={detailLoading}
              error={detailError}
              onClose={closeDetail}
              onRetry={() => {
                if (selectedUserId !== null) {
                  void loadUserDetail(selectedUserId);
                }
              }}
              compact
            />
          </View>
        ) : (
          <View
            className={isWide ? 'flex-row items-start' : ''}
            style={{ gap: 20 }}
          >
            <View
              className="min-w-0 flex-1 overflow-hidden rounded-xl border border-admin-border bg-admin-surface"
            >
              <View className="flex-row items-center justify-between border-b border-admin-border px-5 py-5">
                <View>
                  <Text className="font-pretendard-semibold text-[16px] text-admin-text">
                    회원 목록
                  </Text>

                  <Text className="mt-1 font-pretendard text-[12px] text-admin-muted">
                    총 {formatNumber(totalElements)}명 중{' '}
                    {formatNumber(startIndex)}–
                    {formatNumber(endIndex)}명 표시
                  </Text>
                </View>

                <View className="rounded-md border border-admin-border bg-admin-elevated px-3 py-2">
                  <Text className="font-pretendard-medium text-[11px] text-admin-muted">
                    조회 전용
                  </Text>
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator
                contentContainerStyle={{
                  flexGrow: 1,
                }}
              >
                <View
                  style={{
                    minWidth: isCompact ? 680 : 740,
                    flex: 1,
                  }}
                >
                  <View className="flex-row border-b border-admin-border bg-admin-elevated px-5 py-4">
                    <Text className="w-[70px] font-pretendard-medium text-[12px] text-admin-muted">
                      ID
                    </Text>

                    <Text className="w-[170px] font-pretendard-medium text-[12px] text-admin-muted">
                      회원
                    </Text>

                    <Text className="min-w-0 flex-1 font-pretendard-medium text-[12px] text-admin-muted">
                      이메일
                    </Text>

                    <Text className="w-[100px] font-pretendard-medium text-[12px] text-admin-muted">
                      권한
                    </Text>

                    <Text className="w-[110px] font-pretendard-medium text-[12px] text-admin-muted">
                      가입일
                    </Text>

                    <View className="w-5" />
                  </View>

                  {loading ? (
                    <View className="items-center justify-center py-20">
                      <ActivityIndicator
                        size="small"
                        color={COLORS.primary}
                      />

                      <Text className="mt-4 font-pretendard text-[12px] text-admin-muted">
                        회원 목록을 불러오는 중입니다.
                      </Text>
                    </View>
                  ) : users.length === 0 ? (
                    <View className="items-center justify-center py-20">
                      <View className="mb-4 h-14 w-14 items-center justify-center rounded-full border border-admin-border bg-admin-elevated">
                        <Users
                          size={25}
                          color={COLORS.muted}
                          strokeWidth={1.7}
                        />
                      </View>

                      <Text className="font-pretendard-semibold text-[14px] text-admin-text">
                        조회된 회원이 없습니다.
                      </Text>

                      <Text className="mt-2 font-pretendard text-[12px] text-admin-muted">
                        검색어나 필터 조건을 확인해 주세요.
                      </Text>
                    </View>
                  ) : (
                    users.map((user) => {
                      const selected =
                        selectedUserId === user.userId;

                      return (
                        <Pressable
                          key={user.userId}
                          onPress={() => selectUser(user.userId)}
                          className={`flex-row items-center border-b border-admin-border px-5 py-4 ${
                            selected
                              ? 'bg-admin-primaryMuted'
                              : 'bg-admin-surface active:bg-admin-hover'
                          }`}
                        >
                          <Text className="w-[70px] font-pretendard-medium text-[12px] text-admin-muted">
                            #{user.userId}
                          </Text>

                          <View className="w-[170px] flex-row items-center">
                            <UserAvatar
                              nickname={user.nickname}
                              size={34}
                            />

                            <Text
                              className="ml-3 flex-1 font-pretendard-medium text-[13px] text-admin-text"
                              numberOfLines={1}
                            >
                              {user.nickname}
                            </Text>
                          </View>

                          <Text
                            className="min-w-0 flex-1 pr-4 font-pretendard text-[12px] text-admin-secondary"
                            numberOfLines={1}
                          >
                            {user.email}
                          </Text>

                          <View className="w-[100px]">
                            <RoleBadge role={user.role} />
                          </View>

                          <Text className="w-[110px] font-pretendard text-[12px] text-admin-secondary">
                            {formatDate(user.createdAt)}
                          </Text>

                          <ChevronRight
                            size={17}
                            color={
                              selected
                                ? COLORS.primary
                                : COLORS.muted
                            }
                            strokeWidth={1.8}
                          />
                        </Pressable>
                      );
                    })
                  )}
                </View>
              </ScrollView>

              <View
                className={
                  isCompact
                    ? 'gap-4 border-t border-admin-border px-5 py-5'
                    : 'flex-row items-center justify-between border-t border-admin-border px-5 py-5'
                }
              >
                <Text className="font-pretendard text-[12px] text-admin-muted">
                  페이지 {totalPages === 0 ? 0 : page + 1} /{' '}
                  {totalPages}
                </Text>

                <View className="flex-row items-center gap-2">
                  <Pressable
                    onPress={() => setPage((prev) => prev - 1)}
                    disabled={!canPrevious || loading}
                    className="h-9 w-9 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated active:bg-admin-hover"
                    style={{
                      opacity:
                        !canPrevious || loading ? 0.4 : 1,
                    }}
                  >
                    <ChevronLeft
                      size={17}
                      color={COLORS.secondary}
                      strokeWidth={1.8}
                    />
                  </Pressable>

                  <View className="min-w-[72px] items-center">
                    <Text className="font-pretendard-medium text-[12px] text-admin-secondary">
                      {totalPages === 0 ? 0 : page + 1} /{' '}
                      {totalPages}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => setPage((prev) => prev + 1)}
                    disabled={!canNext || loading}
                    className="h-9 w-9 items-center justify-center rounded-lg border border-admin-border bg-admin-elevated active:bg-admin-hover"
                    style={{
                      opacity: !canNext || loading ? 0.4 : 1,
                    }}
                  >
                    <ChevronRight
                      size={17}
                      color={COLORS.secondary}
                      strokeWidth={1.8}
                    />
                  </Pressable>
                </View>
              </View>
            </View>

            {selectedUserId !== null ? (
              <View
                style={{
                  width: isWide ? 340 : '100%',
                }}
              >
                <DetailPanel
                  user={selectedUser}
                  loading={detailLoading}
                  error={detailError}
                  onClose={closeDetail}
                  onRetry={() => {
                    void loadUserDetail(selectedUserId);
                  }}
                  compact={!isWide}
                />
              </View>
            ) : null}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
