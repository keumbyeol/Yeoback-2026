import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';

import {
  ActivityIndicator,
  AppState,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { getUserAccounts, type UserAccount } from '@/api/userAccounts';
import { getMyPage } from '@/api/auth';
import {
  createTossDeepLink,
  openTossTransfer,
} from '@/features/planner/budget/utils/tossDeepLink';
import {
  getPlannerMembers,
  type PlannerMember,
} from '@/api/companion';

import {
  getDashboard,
  createGroup,
  updateGroup,
  createExpense,
  updateExpense,
  confirmContribution,
  cancelContribution,
  confirmTransfer,
  cancelTransfer,
  getTransferRecipientAccount,
  getGroupTossLink,
  sendSettlementTransferRequest,
  sendSettlementContributionRequest,
  type DashboardResponse,
  type ContributionResponse,
  type ExpenseResponse,
  type TransferResponse,
} from '@/api/settlement';

import {
  getMyPlanners,
  getPlanner,
  type ExpenseCategory,
  type Planner,
  type PlannerWithDetails,
} from '@/api/planner';

import { SettlementGroupCard } from '@/features/planner/budget/components/SettlementGroupCard';
import { ContributionList } from '@/features/planner/budget/components/ContributionList';
import { SettlementExpenseList } from '@/features/planner/budget/components/SettlementExpenseList';
import { SettlementTransferCard } from '@/features/planner/budget/components/SettlementTransferCard';

import {
  CreateSettlementGroupModal,
  type SettlementMemberOption,
} from '@/features/planner/budget/components/CreateSettlementGroupModal';

import { CreateSettlementExpenseModal } from '@/features/planner/budget/components/CreateSettlementExpenseModal';

import { CategoryCard } from '@/features/planner/budget/components/CategoryCard';

import {
  DonutChart,
  type DonutSegment,
} from '@/features/planner/budget/components/DonutChart';

import { ExpenseRow } from '@/features/planner/budget/components/ExpenseRow';
import { AppShell } from '@/common/components/layout/AppShell';

import {
  IconBed,
  IconCamera,
  IconCar,
  IconChevronDown,
  IconChevronRight,
  IconMoreHorizontal,
  IconPlus,
  IconUtensils,
} from '@/common/components/icon/Icons';

import { Colors } from '@/constants/theme';

import {
  setActivePlannerIdImmediate,
  useActivePlannerId,
} from '@/features/planner/hooks/useActivePlanner';

// =============================================================================
// 타입
// =============================================================================

type MainTab = 'budget' | 'settlement';

type SettlementTab = 'group' | 'advance';

type AdvanceTab = 'outgoing' | 'incoming' | 'expenses';

// =============================================================================
// 상수
// =============================================================================

const ACCENT_BLUE = '#6C93D6';
const MUTED_GRAY = '#9C9C9C';

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  숙소: '#8979FE',
  식비: '#FF928B',
  교통: '#3CC3E0',
  관광: '#FFAE4B',
  기타: '#547FF0',
};

const CATEGORY_ICON: Record<
  ExpenseCategory,
  (size: number) => React.ReactNode
> = {
  숙소: (size) => <IconBed size={size} color={Colors.primary} />,
  식비: (size) => <IconUtensils size={size} color={Colors.primary} />,
  교통: (size) => <IconCar size={size} color={Colors.primary} />,
  관광: (size) => <IconCamera size={size} color={Colors.primary} />,
  기타: (size) => (
    <IconMoreHorizontal size={size} color={Colors.primary} />
  ),
};

const CATEGORIES: ExpenseCategory[] = [
  '숙소',
  '식비',
  '교통',
  '관광',
  '기타',
];

// =============================================================================
// 유틸
// =============================================================================

const formatWon = (value: number) =>
  `₩ ${Math.round(value || 0).toLocaleString('ko-KR')}`;

const normalizeEmail = (email?: string | null) =>
  (email ?? '').trim().toLowerCase();

const parsePrice = (item: any): number => {
  const value = item?.price ?? item?.amount ?? item?.customPrice;

  if (value == null || value === '') return 0;

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  const parsed = Number(
    String(value).replace(/[^0-9.-]/g, ''),
  );

  return Number.isFinite(parsed) ? parsed : 0;
};

const parseCategory = (item: any): ExpenseCategory => {
  const rawCategory =
    item?.category || item?.customTag || item?.placeType;

  if (
    rawCategory === '식당' ||
    rawCategory === 'RESTAURANT' ||
    rawCategory === '식비'
  ) {
    return '식비';
  }

  if (
    rawCategory === '숙소' ||
    rawCategory === 'ACCOMMODATION'
  ) {
    return '숙소';
  }

  if (rawCategory === '교통') return '교통';
  if (rawCategory === '관광') return '관광';

  return '기타';
};

const getErrorMessage = (
  error: unknown,
  fallback: string,
) => {
  const apiMessage = (error as any)?.response?.data?.message;
  if (typeof apiMessage === 'string' && apiMessage.trim()) return apiMessage;

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

// =============================================================================
// 공통 UI
// =============================================================================

interface MainTabButtonProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function MainTabButton({
  label,
  active,
  onPress,
}: MainTabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className={[
        'min-w-[135px] flex-1 items-center justify-center rounded-xl px-5 py-3.5',
        active ? 'bg-white shadow-sm' : 'bg-transparent',
      ].join(' ')}
    >
      <Text
        className={[
          'font-pretendard-semibold text-[15px]',
          active ? 'text-[#426DAE]' : 'text-[#8C98AA]',
        ].join(' ')}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface SubTabButtonProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function SubTabButton({
  label,
  active,
  onPress,
}: SubTabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className={[
        'min-w-[110px] items-center justify-center border-b-[2px] px-5 py-3',
        active
          ? 'border-[#6C93D6]'
          : 'border-transparent',
      ].join(' ')}
    >
      <Text
        className={[
          'font-pretendard-medium text-[15px]',
          active
            ? 'text-[#426DAE]'
            : 'text-[#8A94A6]',
        ].join(' ')}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface SmallTabButtonProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function SmallTabButton({
  label,
  active,
  onPress,
}: SmallTabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className={[
        'items-center justify-center rounded-full px-4 py-2.5',
        active
          ? 'bg-[#EAF1FC]'
          : 'bg-[#F5F7FA]',
      ].join(' ')}
    >
      <Text
        className={[
          'font-pretendard-medium text-[13px]',
          active
            ? 'text-[#426DAE]'
            : 'text-[#8994A5]',
        ].join(' ')}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface SummaryCardProps {
  title: string;
  amount: number;
  description: string;
  accent?: boolean;
}

function SummaryCard({
  title,
  amount,
  description,
  accent = false,
}: SummaryCardProps) {
  return (
    <View
      className={[
        'min-w-[210px] flex-1 rounded-2xl border p-5',
        accent
          ? 'border-[#DCE9FC] bg-[#F1F6FE]'
          : 'border-[#E8ECF2] bg-white',
      ].join(' ')}
    >
      <Text className="font-pretendard-medium text-[14px] text-[#758398]">
        {title}
      </Text>

      <Text
        className={[
          'mt-2 font-pretendard-bold text-[27px]',
          accent
            ? 'text-[#426DAE]'
            : 'text-[#283346]',
        ].join(' ')}
      >
        {formatWon(amount)}
      </Text>

      <Text className="mt-2 font-pretendard text-[12px] text-[#98A2B1]">
        {description}
      </Text>
    </View>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
}

function EmptyState({
  title,
  description,
}: EmptyStateProps) {
  return (
    <View className="items-center justify-center rounded-2xl border border-[#E9EDF3] bg-white px-5 py-12">
      <Text className="text-center font-pretendard-semibold text-[16px] text-[#5D6A7E]">
        {title}
      </Text>

      {!!description && (
        <Text className="mt-2 text-center font-pretendard text-[13px] leading-5 text-[#9AA5B5]">
          {description}
        </Text>
      )}
    </View>
  );
}

// =============================================================================
// 메인 화면
// =============================================================================

export default function BudgetScreen() {
  const router = useRouter();

  const [activePlannerId, setActivePlannerId] =
    useActivePlannerId();

  // 현재 선택된 플래너 ID
  const selectedPlannerId = activePlannerId;

  // ===========================================================================
  // 탭
  // ===========================================================================

  const [mainTab, setMainTab] =
    useState<MainTab>('budget');

  const [settlementTab, setSettlementTab] =
    useState<SettlementTab>('group');

  const [advanceTab, setAdvanceTab] =
    useState<AdvanceTab>('outgoing');

  // ===========================================================================
  // 로그인 사용자
  // ===========================================================================

  const [myEmail, setMyEmail] =
    useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      void getMyPage()
        .then((user) => {
          if (cancelled) return;

          setMyEmail(normalizeEmail(user.email));
        })
        .catch((error) => {
          console.error(
            '로그인 사용자 조회 실패:',
            error,
          );

          if (!cancelled) {
            setMyEmail(null);
          }
        });

      return () => {
        cancelled = true;
      };
    }, []),
  );

  // ===========================================================================
  // 계좌
  // ===========================================================================

  const [accounts, setAccounts] =
    useState<UserAccount[]>([]);

  const [selectedAccountId, setSelectedAccountId] =
    useState<number | null>(null);

  const [accountPickerOpen, setAccountPickerOpen] =
    useState(false);

  const [accountsLoading, setAccountsLoading] =
    useState(true);

  const [accountsError, setAccountsError] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      setAccountsLoading(true);
      setAccountsError(false);

      void getUserAccounts()
        .then((data) => {
          if (cancelled) return;

          const list = Array.isArray(data)
            ? data
            : [];

          setAccounts(list);

          setSelectedAccountId((previous) => {
            if (
              previous != null &&
              list.some(
                (item) =>
                  item.accountId === previous,
              )
            ) {
              return previous;
            }

            return (
              list.find(
                (item) => item.primaryAccount,
              )?.accountId ??
              list[0]?.accountId ??
              null
            );
          });
        })
        .catch((error) => {
          if (cancelled) return;

          console.error(
            '계좌 목록 조회 실패:',
            error,
          );

          setAccountsError(true);
          setAccounts([]);
          setSelectedAccountId(null);
        })
        .finally(() => {
          if (!cancelled) {
            setAccountsLoading(false);
          }
        });

      return () => {
        cancelled = true;
      };
    }, []),
  );

  const selectedAccount =
    accounts.find(
      (item) =>
        item.accountId === selectedAccountId,
    ) ?? null;

  // ===========================================================================
  // 플래너
  // ===========================================================================

  const [tripPickerOpen, setTripPickerOpen] =
    useState(false);

  const [planners, setPlanners] =
    useState<Planner[]>([]);

  const [planner, setPlanner] =
    useState<PlannerWithDetails | null>(null);

  const [allItems, setAllItems] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [plannerError, setPlannerError] =
    useState('');

  const [showAllExpenses, setShowAllExpenses] =
    useState(false);

  const [addingCategory, setAddingCategory] =
    useState(false);

  const [newCategoryName, setNewCategoryName] =
    useState('');

  const [customCategories, setCustomCategories] =
    useState<string[]>([]);

  // ===========================================================================
  // 플래너 멤버
  //
  // 핵심 수정:
  // getPlanner()의 members가 아니라
  // getPlannerMembers() API를 사용합니다.
  // ===========================================================================

  const [plannerMembers, setPlannerMembers] =
    useState<PlannerMember[]>([]);

  const [membersLoading, setMembersLoading] =
    useState(false);

  const [membersError, setMembersError] =
    useState('');

  // ===========================================================================
// 여행 목록 조회
// ===========================================================================

useFocusEffect(
  useCallback(() => {
    let cancelled = false;

    const loadPlanners = async () => {
      try {
        const data = await getMyPlanners();

        if (cancelled) return;

        setPlanners(Array.isArray(data) ? data : []);
      } catch (error) {
        if (cancelled) return;

        console.error('여행 목록 조회 실패:', error);
        setPlanners([]);
      }
    };

    void loadPlanners();

    return () => {
      cancelled = true;
    };
  }, []),
);
  // ---------------------------------------------------------------------------
  // 플래너 상세 조회
  // ---------------------------------------------------------------------------

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      if (!selectedPlannerId) {
        setPlanner(null);
        setAllItems([]);
        setPlannerError('');
        setLoading(false);

        return () => {
          cancelled = true;
        };
      }

      setLoading(true);
      setPlanner(null);
      setAllItems([]);
      setPlannerError('');

      const loadPlanner = async () => {
        try {
          const data =
            await getPlanner(selectedPlannerId);

          if (cancelled) return;

          setPlanner(data);

          const details = (
            data.details ?? []
          ).map((detail: any) => ({
            ...detail,
            isDetail: true,
            title:
              detail.placeName ||
              detail.customTitle ||
              '일정 항목',
            category: parseCategory(detail),
          }));

          const expenses = (
            data.expenses ?? []
          ).map((expense: any) => ({
            ...expense,
            title:
              expense.place ||
              expense.memo ||
              '지출 항목',
            category: parseCategory(expense),
          }));

          setAllItems([
            ...details,
            ...expenses,
          ]);
        } catch (error) {
          if (cancelled) return;

          console.error(
            '플래너 상세 조회 실패:',
            error,
          );

          setPlanner(null);
          setAllItems([]);

          setPlannerError(
            getErrorMessage(
              error,
              '여행 정보를 불러오지 못했습니다.',
            ),
          );
        } finally {
          if (!cancelled) {
            setLoading(false);
          }
        }
      };

      void loadPlanner();

      return () => {
        cancelled = true;
      };
    }, [selectedPlannerId]),
  );

  // ---------------------------------------------------------------------------
  // 플래너 멤버 조회
  //
  // 플래너 대시보드와 동일한 API입니다.
  // GET /api/planners/{plannerId}/members
  // ---------------------------------------------------------------------------

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      if (!selectedPlannerId) {
        setPlannerMembers([]);
        setMembersLoading(false);
        setMembersError('');

        return () => {
          cancelled = true;
        };
      }

      setPlannerMembers([]);
      setMembersLoading(true);
      setMembersError('');

      const loadMembers = async () => {
        try {
          const data =
            await getPlannerMembers(selectedPlannerId);

          if (cancelled) return;

          const members = Array.isArray(data)
            ? data
            : [];

          const unique =
            new Map<number, PlannerMember>();

          for (const member of members) {
            if (
              !member ||
              !Number.isFinite(member.memberId) ||
              member.memberId <= 0
            ) {
              continue;
            }

            unique.set(
              member.memberId,
              member,
            );
          }

          const memberList =
            Array.from(unique.values());

          setPlannerMembers(memberList);

          console.log(
            '[BudgetScreen] 플래너 멤버 조회 성공:',
            {
              plannerId: selectedPlannerId,
              memberCount: memberList.length,
              members: memberList.map((member) => ({
                memberId: member.memberId,
                nickname: member.nickname,
                role: member.role,
              })),
            },
          );
        } catch (error) {
          if (cancelled) return;

          console.error(
            '[BudgetScreen] 플래너 멤버 조회 실패:',
            error,
          );

          setPlannerMembers([]);

          setMembersError(
            getErrorMessage(
              error,
              '여행 멤버 목록을 불러오지 못했습니다.',
            ),
          );
        } finally {
          if (!cancelled) {
            setMembersLoading(false);
          }
        }
      };

      void loadMembers();

      return () => {
        cancelled = true;
      };
    }, [selectedPlannerId]),
  );

  // ---------------------------------------------------------------------------
  // 정산 모달에 전달할 멤버 목록
  //
  // companion.PlannerMember는 memberId, userId,
  // email, nickname, profileImage, role을 포함합니다.
  //
  // 앞서 수정한 SettlementMemberOption과 호환됩니다.
  // ---------------------------------------------------------------------------

  const settlementMembers =
    useMemo<SettlementMemberOption[]>(() => {
      return plannerMembers.map((member) => ({
        memberId: member.memberId,
        email: member.email,
        nickname: member.nickname,
        role: member.role,
      }));
    }, [plannerMembers]);

  // ---------------------------------------------------------------------------
  // 현재 로그인 사용자
  // ---------------------------------------------------------------------------

  const currentMember = useMemo(() => {
    if (!myEmail) return null;

    return (
      plannerMembers.find(
        (member) =>
          normalizeEmail(member.email) ===
          myEmail,
      ) ?? null
    );
  }, [plannerMembers, myEmail]);

  const currentMemberId =
    currentMember?.memberId ?? undefined;

  // ---------------------------------------------------------------------------
  // 멤버 이름
  // ---------------------------------------------------------------------------

  const memberNames =
    useMemo<Record<number, string>>(() => {
      const result: Record<number, string> = {};

      for (const member of plannerMembers) {
        result[member.memberId] =
          member.nickname;
      }

      return result;
    }, [plannerMembers]);

  // ===========================================================================
  // 정산
  // ===========================================================================

  const [settlement, setSettlement] =
    useState<DashboardResponse | null>(null);

  const [settlementLoading, setSettlementLoading] =
    useState(false);

  const [settlementError, setSettlementError] =
    useState('');

  const [groupModalOpen, setGroupModalOpen] =
    useState(false);

  const [expenseModalOpen, setExpenseModalOpen] =
    useState(false);

  const [editingExpense, setEditingExpense] =
    useState<ExpenseResponse | null>(null);

  const [
    contributionToConfirm,
    setContributionToConfirm,
  ] = useState<ContributionResponse | null>(null);

  const [
    contributionAmount,
    setContributionAmount,
  ] = useState('');

  const [
    contributionBusy,
    setContributionBusy,
  ] = useState(false);

  const [groupTossBusy, setGroupTossBusy] = useState(false);

  // 토스 화면을 연 것과 실제 송금 완료는 다릅니다.
  // 사용자가 직접 송금 사실을 확인한 뒤에만 수취인에게 알립니다.
  const [paymentNoticeTarget, setPaymentNoticeTarget] = useState<
    | { kind: 'transfer'; plannerId: number; transferId: number }
    | { kind: 'contribution'; plannerId: number; contributionId: number }
    | null
  >(null);
  const [paymentNoticeBusy, setPaymentNoticeBusy] = useState(false);

  // 토스 앱/화면에서 여백으로 실제 복귀한 경우에만 송금 확인 모달을 표시합니다.
  type PaymentNoticeTarget = NonNullable<typeof paymentNoticeTarget>;
  const pendingTossNoticeRef = useRef<PaymentNoticeTarget | null>(null);
  const tossLeftAppRef = useRef(false);
  const tossLaunchTimeRef = useRef(0);
  const appStateRef = useRef(AppState.currentState);

  const showNoticeAfterTossReturn = useCallback(() => {
    if (!pendingTossNoticeRef.current || !tossLeftAppRef.current) return;
    const target = pendingTossNoticeRef.current;
    pendingTossNoticeRef.current = null;
    tossLeftAppRef.current = false;
    setPaymentNoticeTarget(target);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      const subscription = AppState.addEventListener('change', (nextState) => {
        const previous = appStateRef.current;
        appStateRef.current = nextState;
        if (!pendingTossNoticeRef.current) return;
        if (nextState === 'inactive' || nextState === 'background') {
          tossLeftAppRef.current = true;
        } else if (nextState === 'active' && previous !== 'active') {
          showNoticeAfterTossReturn();
        }
      });
      return () => subscription.remove();
    }

    // 웹에서는 앱 전환 시 페이지가 hidden/visible 상태로 바뀌는지 확인합니다.
    // 일부 모바일 브라우저는 visibilitychange 대신 blur/focus만 발생합니다.
    const onVisibilityChange = () => {
      if (!pendingTossNoticeRef.current) return;
      if (document.visibilityState === 'hidden') {
        tossLeftAppRef.current = true;
      } else if (document.visibilityState === 'visible') {
        showNoticeAfterTossReturn();
      }
    };
    const onBlur = () => {
      if (pendingTossNoticeRef.current) tossLeftAppRef.current = true;
    };
    const onFocus = () => {
      // 딥링크 호출 직후 브라우저가 잠깐 포커스를 잃는 경우는 제외합니다.
      if (Date.now() - tossLaunchTimeRef.current >= 800) {
        showNoticeAfterTossReturn();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [showNoticeAfterTossReturn]);

  const prepareTossNotice = (target: PaymentNoticeTarget) => {
    pendingTossNoticeRef.current = target;
    tossLeftAppRef.current = false;
    tossLaunchTimeRef.current = Date.now();
  };
  const cancelPendingTossNotice = () => {
    pendingTossNoticeRef.current = null;
    tossLeftAppRef.current = false;
  };


  const handleSendPaymentNotice = async () => {
    if (!paymentNoticeTarget || paymentNoticeBusy) return;
    setPaymentNoticeBusy(true);
    setSettlementError('');
    try {
      if (paymentNoticeTarget.kind === 'transfer') {
        await sendSettlementTransferRequest(
          paymentNoticeTarget.plannerId,
          paymentNoticeTarget.transferId,
        );
      } else {
        await sendSettlementContributionRequest(
          paymentNoticeTarget.plannerId,
          paymentNoticeTarget.contributionId,
        );
      }
      setPaymentNoticeTarget(null);
      await refreshSettlement(paymentNoticeTarget.plannerId);
    } catch (error) {
      setSettlementError(
        getErrorMessage(error, '송금 알림을 보내지 못했습니다.'),
      );
    } finally {
      setPaymentNoticeBusy(false);
    }
  };

  const isManager =
    currentMemberId != null &&
    currentMemberId ===
      settlement?.group?.managerMemberId;

  const expenseNames =
    useMemo<Record<number, string>>(() => {
      const result: Record<number, string> = {};

      for (
        const expense of
        settlement?.expenses ?? []
      ) {
        result[expense.expenseId] =
          expense.title;
      }

      return result;
    }, [settlement]);

  // ---------------------------------------------------------------------------
  // 정산 조회
  // ---------------------------------------------------------------------------

  const refreshSettlement =
    useCallback(async (plannerId: number) => {
      const result =
        await getDashboard(plannerId);

      setSettlement(result);
      setSettlementError('');
    }, []);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      if (!selectedPlannerId) {
        setSettlement(null);
        setSettlementLoading(false);

        return () => {
          cancelled = true;
        };
      }

      setSettlement(null);
      setSettlementLoading(true);
      setSettlementError('');

      void getDashboard(selectedPlannerId)
        .then((result) => {
          if (cancelled) return;

          setSettlement(result);
          setSettlementError('');
        })
        .catch((error) => {
          if (cancelled) return;

          setSettlementError(
            getErrorMessage(
              error,
              '정산 정보를 불러오지 못했습니다.',
            ),
          );
        })
        .finally(() => {
          if (!cancelled) {
            setSettlementLoading(false);
          }
        });

      return () => {
        cancelled = true;
      };
    }, [selectedPlannerId]),
  );

  // ---------------------------------------------------------------------------
  // 공동경비 저장
  // ---------------------------------------------------------------------------

  const saveGroup = async (
    payload: Parameters<typeof createGroup>[1],
  ) => {
    if (!selectedPlannerId) {
      throw new Error(
        '여행을 선택해 주세요.',
      );
    }

    if (settlement?.group) {
      await updateGroup(
        selectedPlannerId,
        payload,
      );
    } else {
      await createGroup(
        selectedPlannerId,
        payload,
      );
    }

    await refreshSettlement(
      selectedPlannerId,
    );
  };

  // ---------------------------------------------------------------------------
  // 지출 저장
  // ---------------------------------------------------------------------------

  const saveExpense = async (
    payload: Parameters<typeof createExpense>[1],
  ) => {
    if (!selectedPlannerId) {
      throw new Error(
        '여행을 선택해 주세요.',
      );
    }

    if (editingExpense) {
      await updateExpense(
        selectedPlannerId,
        editingExpense.expenseId,
        payload,
      );
    } else {
      await createExpense(
        selectedPlannerId,
        payload,
      );
    }

    await refreshSettlement(
      selectedPlannerId,
    );
  };

  // ---------------------------------------------------------------------------
  // 공동경비 입금 확인
  // ---------------------------------------------------------------------------

  const handleConfirmContribution =
    async () => {
      if (
        !selectedPlannerId ||
        !contributionToConfirm
      ) {
        return;
      }

      const paidAmount = Number(
        contributionAmount.replace(
          /,/g,
          '',
        ),
      );

      if (
        !Number.isSafeInteger(paidAmount) ||
        paidAmount < 0 ||
        paidAmount >
          contributionToConfirm.requiredAmount
      ) {
        setSettlementError(
          '납부 확인 금액을 0원 이상, 분담금 이하로 입력해 주세요.',
        );

        return;
      }

      setContributionBusy(true);

      try {
        await confirmContribution(
          selectedPlannerId,
          contributionToConfirm.contributionId,
          { paidAmount },
        );

        await refreshSettlement(
          selectedPlannerId,
        );

        setContributionToConfirm(null);
      } catch (error) {
        setSettlementError(
          getErrorMessage(
            error,
            '납부 확인에 실패했습니다.',
          ),
        );
      } finally {
        setContributionBusy(false);
      }
    };

  const handleCancelContribution =
    async (item: ContributionResponse) => {
      if (!selectedPlannerId) return;

      try {
        await cancelContribution(
          selectedPlannerId,
          item.contributionId,
        );

        await refreshSettlement(
          selectedPlannerId,
        );
      } catch (error) {
        setSettlementError(
          getErrorMessage(
            error,
            '납부 확인 취소에 실패했습니다.',
          ),
        );
      }
    };

  // ---------------------------------------------------------------------------
  // 송금 상태
  // ---------------------------------------------------------------------------

  const handleTransferStatus = async (
    transfer: TransferResponse,
    action: 'confirm' | 'cancel',
  ) => {
    if (!selectedPlannerId) return;

    try {
      if (action === 'confirm') {
        await confirmTransfer(
          selectedPlannerId,
          transfer.transferId,
        );
      } else {
        await cancelTransfer(
          selectedPlannerId,
          transfer.transferId,
        );
      }

      await refreshSettlement(
        selectedPlannerId,
      );
    } catch (error) {
      setSettlementError(
        getErrorMessage(
          error,
          '송금 상태 변경에 실패했습니다.',
        ),
      );
    }
  };

  // ---------------------------------------------------------------------------
  // 토스 송금: 서버에서 수취인 대표 계좌와 정산 금액을 조회합니다.
  // ---------------------------------------------------------------------------

  const handleTossTransfer = async (transfer: TransferResponse) => {
    if (!selectedPlannerId) {
      throw new Error('여행을 먼저 선택해 주세요.');
    }

    if (transfer.status !== 'PENDING') {
      throw new Error('이미 완료된 정산입니다.');
    }

    if (currentMemberId == null || transfer.senderMemberId !== currentMemberId) {
      throw new Error('본인이 송금해야 하는 정산만 진행할 수 있습니다.');
    }

    const recipientAccount = await getTransferRecipientAccount(
      selectedPlannerId,
      transfer.transferId,
    );

    if (!recipientAccount.bankName || !recipientAccount.accountNumber) {
      throw new Error('받는 사람의 대표 계좌가 등록되지 않았습니다.');
    }

    if (recipientAccount.amount !== transfer.amount) {
      throw new Error('정산 금액이 변경되었습니다. 새로고침 후 다시 시도해 주세요.');
    }

    const deepLink = createTossDeepLink({
      bankName: recipientAccount.bankName,
      accountNumber: recipientAccount.accountNumber,
      amount: recipientAccount.amount,
    });

    prepareTossNotice({
      kind: 'transfer',
      plannerId: selectedPlannerId,
      transferId: transfer.transferId,
    });
    try {
      const result = await openTossTransfer(deepLink);
      if (result.status === 'desktop') {
        throw new Error('토스 송금은 모바일에서 진행해 주세요.');
      }
      if (result.status === 'failed') {
        throw new Error(result.message);
      }
      // 모달은 AppState 또는 웹 복귀 이벤트에서만 열립니다.
    } catch (error) {
      cancelPendingTossNotice();
      throw error;
    }
  };

  // ---------------------------------------------------------------------------
  // 공동경비 토스 송금
  // 선결제와 동일하게 서버가 수취인 계좌 및 송금액을 검증합니다.
  // ---------------------------------------------------------------------------

  const handleGroupTossTransfer = async () => {
    if (!selectedPlannerId || !settlement?.group) {
      setSettlementError('공동경비를 먼저 생성해 주세요.');
      return;
    }

    if (currentMemberId == null) {
      setSettlementError('현재 로그인한 여행 멤버를 확인할 수 없습니다.');
      return;
    }

    if (isManager) {
      setSettlementError('공동경비 관리자는 본인에게 송금할 수 없습니다.');
      return;
    }

    const myContribution = settlement.group.contributions.find(
      (item) => item.memberId === currentMemberId,
    );
    const remaining = myContribution
      ? myContribution.requiredAmount - myContribution.paidAmount
      : 0;

    if (!myContribution) {
      setSettlementError('본인의 공동경비 납부 내역을 찾지 못했습니다.');
      return;
    }

    if (remaining <= 0) {
      setSettlementError('송금할 공동경비 미납액이 없습니다.');
      return;
    }

    setGroupTossBusy(true);
    setSettlementError('');

    try {
      const { deepLinkUrl } = await getGroupTossLink(selectedPlannerId);
      if (!deepLinkUrl) {
        throw new Error('공동경비 송금 링크를 불러오지 못했습니다.');
      }

      prepareTossNotice({
        kind: 'contribution',
        plannerId: selectedPlannerId,
        contributionId: myContribution.contributionId,
      });
      const result = await openTossTransfer(deepLinkUrl);
      if (result.status === 'desktop') {
        throw new Error('토스 송금은 모바일에서 진행해 주세요.');
      }
      if (result.status === 'failed') {
        throw new Error(result.message);
      }
      // 모달은 AppState 또는 웹 복귀 이벤트에서만 열립니다.
    } catch (error) {
      cancelPendingTossNotice();
      setSettlementError(
        getErrorMessage(error, '공동경비 송금을 실행하지 못했습니다.'),
      );
    } finally {
      setGroupTossBusy(false);
    }
  };

  // ===========================================================================
  // 여행 변경
  // ===========================================================================

  const selectTrip = async (id: number) => {
    setGroupModalOpen(false);
    setExpenseModalOpen(false);
    setEditingExpense(null);
    setContributionToConfirm(null);

    setTripPickerOpen(false);
    setAccountPickerOpen(false);
    setPaymentNoticeTarget(null);
    cancelPendingTossNotice();

    setSettlementTab('group');
    setAdvanceTab('outgoing');

    try {
      await setActivePlannerIdImmediate(id);
      setActivePlannerId(id);
    } catch (error) {
      console.error(
        '여행 선택 실패:',
        error,
      );

      setSettlementError(
        '여행 변경에 실패했습니다.',
      );
    }
  };

  // ===========================================================================
  // 여행 예산 계산
  // ===========================================================================

  const submitNewCategory = () => {
    const name =
      newCategoryName.trim();

    if (name) {
      setCustomCategories(
        (previous) => [
          ...previous,
          name,
        ],
      );
    }

    setNewCategoryName('');
    setAddingCategory(false);
  };

  const spentByCategory = useMemo(() => {
    const amounts: Record<
      ExpenseCategory,
      number
    > = {
      숙소: 0,
      식비: 0,
      교통: 0,
      관광: 0,
      기타: 0,
    };

    for (const item of allItems) {
      const category =
        parseCategory(item);

      const price =
        parsePrice(item);

      amounts[category] += price;
    }

    return amounts;
  }, [allItems]);

  const totalSpent = useMemo(
    () =>
      Object.values(
        spentByCategory,
      ).reduce(
        (sum, amount) =>
          sum + amount,
        0,
      ),
    [spentByCategory],
  );

  const totalBudget =
    planner?.totalBudget ?? 0;

  const spentPercent =
    totalBudget > 0
      ? Math.round(
          (totalSpent / totalBudget) *
            100,
        )
      : 0;

  const donutData: DonutSegment[] =
    CATEGORIES.map((label) => ({
      label,
      value:
        spentByCategory[label],
      color:
        CATEGORY_COLORS[label],
    }));

  const visibleExpenses =
    showAllExpenses
      ? allItems
      : allItems.slice(0, 4);

  // ===========================================================================
  // 정산 화면 계산
  // ===========================================================================

  const group =
    settlement?.group ?? null;

  const outgoingTransfers =
    settlement?.myOutgoingTransfers ?? [];

  const incomingTransfers =
    settlement?.myIncomingTransfers ?? [];

  const pendingOutgoingAmount =
    settlement?.myPendingOutgoingAmount ?? 0;

  const pendingIncomingAmount =
    settlement?.myPendingIncomingAmount ?? 0;

  const pendingOutgoingCount =
    outgoingTransfers.filter(
      (transfer) =>
        transfer.status === 'PENDING',
    ).length;

  const pendingIncomingCount =
    incomingTransfers.filter(
      (transfer) =>
        transfer.status === 'PENDING',
    ).length;

  const totalExpenseCount =
    settlement?.expenses.length ?? 0;

  // ===========================================================================
  // 렌더링
  // ===========================================================================

  return (
    <AppShell
      activeRoute="/planner/budget/budget"
      mode="planner"
      flexContent
    >
      <ScrollView
        className="min-w-0 flex-1"
        contentContainerStyle={{
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="relative min-h-full flex-1">
          {/* 드롭다운 외부 클릭 */}

          {(accountPickerOpen ||
            tripPickerOpen) && (
            <Pressable
              onPress={() => {
                setAccountPickerOpen(false);
                setTripPickerOpen(false);
              }}
              accessibilityLabel="선택 목록 닫기"
              className="absolute inset-0"
              style={{
                zIndex: 20,
              }}
            />
          )}

          <View
            className="w-full gap-6 p-5 tablet:p-8"
            pointerEvents="box-none"
          >
            {/* =============================================================
                헤더
            ============================================================= */}

            <View className="z-20 flex-row flex-wrap items-start justify-between gap-5">
              <View className="gap-2">
                <Text className="font-nanum text-[28px] text-text">
                  여행 예산
                </Text>

                <Text className="font-pretendard text-[16px] text-text-muted">
                  여행 예산부터 공동경비 정산까지
                  한곳에서 관리해 보세요.
                </Text>
              </View>

              {/* 여행 / 계좌 선택 */}

              <View className="relative z-30 max-w-full items-end gap-2">
                <Pressable
                  onPress={() => {
                    setAccountPickerOpen(false);

                    setTripPickerOpen(
                      (previous) =>
                        !previous,
                    );
                  }}
                  className="flex-row items-center justify-end gap-1"
                  accessibilityRole="button"
                  accessibilityLabel="여행 선택"
                >
                  <Text
                    className="max-w-[220px] font-pretendard text-[18px] text-text"
                    numberOfLines={1}
                  >
                    {planner?.title ??
                      planners.find(
                        (item) =>
                          item.plannerId ===
                          selectedPlannerId,
                      )?.title ??
                      '여행 선택'}
                  </Text>

                  <IconChevronDown
                    size={16}
                    color="#253449"
                  />
                </Pressable>

                {tripPickerOpen && (
                  <View
                    className="absolute right-0 top-[28px] z-50 w-[200px] overflow-hidden rounded-[14px] bg-surface py-1.5 shadow-panel"
                    style={{
                      elevation: 12,
                    }}
                  >
                    {planners.length === 0 ? (
                      <Text className="px-4 py-3 font-pretendard text-[14px] text-text-muted">
                        여행이 없어요
                      </Text>
                    ) : (
                      <ScrollView
                        nestedScrollEnabled
                        style={{
                          maxHeight: 280,
                        }}
                        showsVerticalScrollIndicator={false}
                      >
                        {planners.map(
                          (item) => (
                            <Pressable
                              key={
                                item.plannerId
                              }
                              className="px-4 py-3 active:bg-surface-muted"
                              onPress={() =>
                                void selectTrip(
                                  item.plannerId,
                                )
                              }
                            >
                              <Text
                                className="font-pretendard text-[14px] text-text"
                                numberOfLines={1}
                              >
                                {item.title}
                              </Text>
                            </Pressable>
                          ),
                        )}
                      </ScrollView>
                    )}
                  </View>
                )}

                {/* 정산 계좌 */}

                {accountsLoading ? (
                  <Text className="font-pretendard text-[13px] text-text-muted">
                    계좌 불러오는 중...
                  </Text>
                ) : accountsError ? (
                  <Text className="font-pretendard text-[13px] text-[#C25A5A]">
                    계좌 조회 실패
                  </Text>
                ) : accounts.length === 0 ? (
                  <Pressable
                    onPress={() =>
                      router.push(
                        '/global/account/mypage',
                      )
                    }
                  >
                    <Text className="font-pretendard text-[13px] text-text-muted underline">
                      정산 계좌 등록하기 ›
                    </Text>
                  </Pressable>
                ) : (
                  <View className="relative items-end">
                    <Pressable
                      onPress={() => {
                        setTripPickerOpen(false);

                        setAccountPickerOpen(
                          (previous) =>
                            !previous,
                        );
                      }}
                      className="flex-row items-center justify-end gap-2 py-1.5"
                      accessibilityRole="button"
                    >
                      <Text className="font-pretendard text-[13px] text-text-muted">
                        정산 계좌
                      </Text>

                      <Text
                        className="max-w-[280px] font-pretendard-medium text-[14px] text-text"
                        numberOfLines={1}
                      >
                        {selectedAccount
                          ? `${selectedAccount.bankName} ${selectedAccount.accountNumber}${
                              selectedAccount.primaryAccount
                                ? ' (대표)'
                                : ''
                            }`
                          : '계좌 선택'}
                      </Text>

                      <IconChevronDown
                        size={16}
                        color="#253449"
                      />
                    </Pressable>

                    {accountPickerOpen && (
                      <View
                        className="absolute right-0 top-[38px] z-50 w-[320px] max-w-full overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-panel"
                        style={{
                          elevation: 12,
                        }}
                      >
                        <ScrollView
                          nestedScrollEnabled
                          style={{
                            maxHeight: 240,
                          }}
                        >
                          {accounts.map(
                            (account) => (
                              <Pressable
                                key={
                                  account.accountId
                                }
                                onPress={() => {
                                  setSelectedAccountId(
                                    account.accountId,
                                  );

                                  setAccountPickerOpen(
                                    false,
                                  );
                                }}
                                className="min-h-[52px] flex-row items-center justify-between px-4 py-3 active:bg-surface-muted"
                              >
                                <Text
                                  className="min-w-0 flex-1 font-pretendard text-[14px] text-text"
                                  numberOfLines={1}
                                >
                                  {account.bankName}{' '}
                                  {account.accountNumber}
                                  {account.primaryAccount
                                    ? ' (대표)'
                                    : ''}
                                </Text>

                                {account.accountId ===
                                  selectedAccountId && (
                                  <Text className="ml-2 font-pretendard-semibold text-[16px] text-[#6C93D6]">
                                    ✓
                                  </Text>
                                )}
                              </Pressable>
                            ),
                          )}
                        </ScrollView>
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>

            {/* =============================================================
                메인 탭
            ============================================================= */}

            <View className="rounded-2xl bg-[#E9EDF4] p-1.5">
              <View className="flex-row flex-wrap gap-1">
                <MainTabButton
                  label="여행 예산"
                  active={
                    mainTab === 'budget'
                  }
                  onPress={() =>
                    setMainTab('budget')
                  }
                />

                <MainTabButton
                  label="공동경비 · 정산"
                  active={
                    mainTab === 'settlement'
                  }
                  onPress={() =>
                    setMainTab('settlement')
                  }
                />
              </View>
            </View>

            {/* =============================================================
                공통 로딩 / 오류
            ============================================================= */}

            {loading ? (
              <View className="items-center py-16">
                <ActivityIndicator
                  color={ACCENT_BLUE}
                />

                <Text className="mt-4 font-pretendard text-[14px] text-text-muted">
                  여행 정보를 불러오는 중입니다.
                </Text>
              </View>
            ) : !planner ? (
              <EmptyState
                title={
                  plannerError ||
                  '여행을 먼저 만들어 보세요.'
                }
                description="여행을 선택하면 예산과 정산 내역을 확인할 수 있습니다."
              />
            ) : mainTab === 'budget' ? (
              <>
                {/* =========================================================
                    여행 예산 탭
                ========================================================= */}

                {/* 총 예산 / 차트 */}

                <View className="flex-row flex-wrap items-center justify-between gap-10 rounded-[14px] bg-white/60 px-6 py-8 shadow-card tablet:px-[60px] tablet:py-[45px]">
                  <View className="gap-10">
                    <View className="gap-1.5">
                      <Text className="font-pretendard text-[18px] text-text">
                        총 예산
                      </Text>

                      <Text className="font-pretendard-bold text-[32px] text-text">
                        {planner.totalBudget != null
                          ? formatWon(
                              planner.totalBudget,
                            )
                          : '미설정'}
                      </Text>
                    </View>

                    <View className="gap-1.5">
                      <Text className="font-pretendard text-[18px] text-text">
                        지출 금액
                      </Text>

                      <Text className="font-pretendard-bold text-[28px] text-[#6C93D6]">
                        {formatWon(
                          totalSpent,
                        )}{' '}
                        {totalBudget > 0 && (
                          <Text className="font-pretendard text-[20px] text-text-muted">
                            ({spentPercent}%)
                          </Text>
                        )}
                      </Text>
                    </View>
                  </View>

                  <DonutChart
                    data={donutData}
                    size={200}
                    strokeWidth={34}
                    centerLabel="지출 비율"
                    centerLabelColor={
                      Colors.primary
                    }
                  />

                  {/* 범례 */}

                  <View className="w-[200px] gap-[7px]">
                    {donutData.map(
                      (segment) => (
                        <View
                          key={
                            segment.label
                          }
                          className="flex-row items-center"
                        >
                          <View
                            className="mr-2 h-2 w-2 rounded-full"
                            style={{
                              backgroundColor:
                                segment.color,
                            }}
                          />

                          <Text className="w-8 font-pretendard text-[14px] text-text">
                            {segment.label}
                          </Text>

                          <Text className="font-pretendard text-[14px] text-text-muted">
                            {formatWon(
                              segment.value,
                            )}
                          </Text>
                        </View>
                      ),
                    )}

                    {customCategories.map(
                      (name, index) => (
                        <View
                          key={`${name}-${index}`}
                          className="flex-row items-center"
                        >
                          <View
                            className="mr-2 h-2 w-2 rounded-full"
                            style={{
                              backgroundColor:
                                MUTED_GRAY,
                            }}
                          />

                          <Text
                            className="min-w-0 flex-1 font-pretendard text-[14px] text-text"
                            numberOfLines={1}
                          >
                            {name}
                          </Text>

                          <Text className="font-pretendard text-[14px] text-text-muted">
                            ₩ 0
                          </Text>
                        </View>
                      ),
                    )}

                    {addingCategory ? (
                      <View className="flex-row items-center">
                        <TextInput
                          autoFocus
                          value={
                            newCategoryName
                          }
                          onChangeText={
                            setNewCategoryName
                          }
                          onSubmitEditing={
                            submitNewCategory
                          }
                          onBlur={
                            submitNewCategory
                          }
                          placeholder="항목 이름"
                          placeholderTextColor={
                            MUTED_GRAY
                          }
                          className="h-7 w-[140px] border-b border-text-muted p-0 font-pretendard text-[12px] text-text"
                        />
                      </View>
                    ) : (
                      <Pressable
                        className="mt-2 flex-row items-center active:opacity-60"
                        onPress={() =>
                          setAddingCategory(
                            true,
                          )
                        }
                      >
                        <IconPlus
                          size={11}
                          color={
                            MUTED_GRAY
                          }
                        />

                        <Text className="font-pretendard text-[12px] text-text-muted">
                          {' '}항목 추가
                        </Text>
                      </Pressable>
                    )}
                  </View>
                </View>

                {/* 항목별 예산 */}

                <Text className="font-pretendard-semibold text-[24px] text-text">
                  항목별 예산
                </Text>

                <View className="flex-row flex-wrap gap-3">
                  {CATEGORIES.map(
                    (label) => (
                      <CategoryCard
                        key={label}
                        icon={
                          CATEGORY_ICON[
                            label
                          ](44)
                        }
                        label={label}
                        amount={formatWon(
                          spentByCategory[
                            label
                          ],
                        )}
                        sub={
                          totalSpent > 0
                            ? `전체의 ${Math.round(
                                (spentByCategory[
                                  label
                                ] /
                                  totalSpent) *
                                  100,
                              )}%`
                            : ''
                        }
                        percent={
                          totalSpent > 0
                            ? Math.round(
                                (spentByCategory[
                                  label
                                ] /
                                  totalSpent) *
                                  100,
                              )
                            : 0
                        }
                      />
                    ),
                  )}
                </View>

                {/* 최근 지출 */}

                <View className="flex-row flex-wrap items-center justify-between gap-3">
                  <Text className="font-pretendard-semibold text-[24px] text-text">
                    최근 지출 내역
                  </Text>

                  <Pressable
                    onPress={() =>
                      setShowAllExpenses(
                        (previous) =>
                          !previous,
                      )
                    }
                    className="flex-row items-center justify-end gap-0.5 active:opacity-60"
                  >
                    <Text className="font-pretendard text-[16px] text-text">
                      {showAllExpenses
                        ? '간략히 보기'
                        : '전체 보기'}
                    </Text>

                    <View
                      style={{
                        transform: [
                          {
                            rotate:
                              showAllExpenses
                                ? '90deg'
                                : '0deg',
                          },
                        ],
                      }}
                    >
                      <IconChevronRight
                        size={16}
                        color="#253449"
                      />
                    </View>
                  </Pressable>
                </View>

                <View className="w-full overflow-hidden rounded-[14px] bg-white/60 shadow-card">
                  {visibleExpenses.length === 0 ? (
                    <Text className="py-[38px] text-center font-pretendard text-[18px] text-text-secondary">
                      아직 지출 내역이 없어요
                    </Text>
                  ) : (
                    visibleExpenses.map(
                      (
                        row: any,
                        index,
                      ) => {
                        const price =
                          parsePrice(row);

                        const category =
                          parseCategory(
                            row,
                          );

                        return (
                          <ExpenseRow
                            key={
                              row.detailId ||
                              row.expenseId ||
                              index
                            }
                            icon={
                              CATEGORY_ICON[
                                category
                              ](30)
                            }
                            title={
                              row.title
                            }
                            category={
                              category
                            }
                            amount={
                              price > 0
                                ? formatWon(
                                    price,
                                  )
                                : '-'
                            }
                            date={
                              row.date ||
                              '2026.09.08'
                            }
                            showDivider={
                              index <
                              visibleExpenses.length -
                                1
                            }
                          />
                        );
                      },
                    )
                  )}
                </View>
              </>
            ) : (
              <>
                {/* =========================================================
                    공동경비 · 정산 탭
                ========================================================= */}

                {/* 요약 */}

                <View className="gap-2">
                  <Text className="font-pretendard-semibold text-[22px] text-[#283346]">
                    정산 현황
                  </Text>

                  <Text className="font-pretendard text-[13px] text-[#8A94A6]">
                    내가 보내야 할 돈과 받을 돈을
                    한눈에 확인하세요.
                  </Text>
                </View>

                <View className="flex-row flex-wrap gap-4">
                  <SummaryCard
                    title="내가 보낼 돈"
                    amount={
                      pendingOutgoingAmount
                    }
                    description={`미완료 정산 ${pendingOutgoingCount}건`}
                    accent
                  />

                  <SummaryCard
                    title="내가 받을 돈"
                    amount={
                      pendingIncomingAmount
                    }
                    description={`미완료 정산 ${pendingIncomingCount}건`}
                  />
                </View>

                {/* 내부 탭 */}

                <View className="overflow-hidden rounded-2xl border border-[#E9EDF3] bg-white">
                  <View className="flex-row flex-wrap border-b border-[#E9EDF3] px-4">
                    <SubTabButton
                      label="공동경비"
                      active={
                        settlementTab ===
                        'group'
                      }
                      onPress={() =>
                        setSettlementTab(
                          'group',
                        )
                      }
                    />

                    <SubTabButton
                      label="선결제 정산"
                      active={
                        settlementTab ===
                        'advance'
                      }
                      onPress={() =>
                        setSettlementTab(
                          'advance',
                        )
                      }
                    />
                  </View>

                  <View className="gap-5 p-4 tablet:p-6">
                    {/* 멤버 조회 상태 */}

                    {membersLoading && (
                      <View className="flex-row items-center gap-2 rounded-xl bg-[#F5F8FD] px-4 py-3">
                        <ActivityIndicator
                          size="small"
                          color={ACCENT_BLUE}
                        />

                        <Text className="font-pretendard text-[13px] text-[#758398]">
                          여행 멤버 목록을 불러오는 중입니다.
                        </Text>
                      </View>
                    )}

                    {!!membersError && (
                      <Text className="rounded-xl bg-[#FFF1F1] px-4 py-3 font-pretendard text-[13px] text-[#C25A5A]">
                        {membersError}
                      </Text>
                    )}

                    {plannerMembers.length > 0 &&
                      myEmail &&
                      !currentMember && (
                        <Text className="rounded-xl bg-[#FFF8EA] px-4 py-3 font-pretendard text-[13px] text-[#A97928]">
                          현재 로그인한 계정과 플래너
                          멤버를 연결하지 못했습니다.
                          멤버의 이메일 정보를 확인해
                          주세요.
                        </Text>
                      )}

                    {!!settlementError && (
                      <Text className="rounded-xl bg-[#FFF1F1] px-4 py-3 font-pretendard text-[13px] text-[#C25A5A]">
                        {settlementError}
                      </Text>
                    )}

                    {/* 새로고침 */}

                    <View className="flex-row items-center justify-between gap-3">
                      <Text className="font-pretendard text-[12px] text-[#9AA5B5]">
                        {settlementTab === 'group'
                          ? `여행 멤버 ${plannerMembers.length}명의 공동경비 납부 현황`
                          : '개인이 먼저 결제한 비용의 정산 현황'}
                      </Text>

                      <Pressable
                        onPress={() => {
                          if (!selectedPlannerId) return;

                          void refreshSettlement(
                            selectedPlannerId,
                          ).catch((error) => {
                            setSettlementError(
                              getErrorMessage(
                                error,
                                '새로고침에 실패했습니다.',
                              ),
                            );
                          });

                          void getPlannerMembers(
                            selectedPlannerId,
                          )
                            .then((members) => {
                              setPlannerMembers(
                                Array.isArray(members)
                                  ? members
                                  : [],
                              );

                              setMembersError('');
                            })
                            .catch((error) => {
                              setMembersError(
                                getErrorMessage(
                                  error,
                                  '멤버 새로고침에 실패했습니다.',
                                ),
                              );
                            });
                        }}
                        className="rounded-lg border border-[#DEE5EF] px-3 py-2"
                      >
                        <Text className="font-pretendard-medium text-[12px] text-[#547BB9]">
                          새로고침
                        </Text>
                      </Pressable>
                    </View>

                    {settlementLoading ? (
                      <View className="items-center py-12">
                        <ActivityIndicator
                          color={ACCENT_BLUE}
                        />

                        <Text className="mt-3 font-pretendard text-[13px] text-[#8A94A6]">
                          정산 정보를 불러오는 중입니다.
                        </Text>
                      </View>
                    ) : !settlement ? (
                      <EmptyState
                        title="정산 정보를 불러오지 못했습니다."
                        description="새로고침을 눌러 다시 시도해 주세요."
                      />
                    ) : settlementTab === 'group' ? (
                      <>
                        {/* =================================================
                            공동경비
                        ================================================= */}

                        <View className="gap-1">
                          <Text className="font-pretendard-semibold text-[19px] text-[#283346]">
                            공동경비 관리
                          </Text>

                          <Text className="font-pretendard text-[12px] text-[#8A94A6]">
                            여행에 사용할 공동경비를
                            모으고 납부 상태를 관리합니다.
                          </Text>
                        </View>

                        <SettlementGroupCard
                          group={group}
                          onCreate={() => {
                            setGroupModalOpen(true);
                          }}
                          onEdit={
                            isManager
                              ? () => {
                                  setGroupModalOpen(true);
                                }
                              : undefined
                          }
                        />

                        {group ? (
                          <>
                            <View className="mt-2 gap-1">
                              <Text className="font-pretendard-semibold text-[18px] text-[#283346]">
                                멤버별 납부 현황
                              </Text>

                              <Text className="font-pretendard text-[12px] text-[#8A94A6]">
                                관리자는 실제 입금 내역을
                                확인한 뒤 납부 상태를
                                변경할 수 있습니다.
                              </Text>
                            </View>

                            {!isManager && currentMemberId != null &&
                              group.contributions.some(
                                (item) =>
                                  item.memberId === currentMemberId &&
                                  item.requiredAmount > item.paidAmount,
                              ) && (
                                <View className="gap-2 rounded-2xl border border-[#E1EAF7] bg-[#F7FAFF] p-4">
                                  <View className="flex-row flex-wrap items-center justify-between gap-3">
                                    <View className="min-w-0 flex-1 gap-1">
                                      <Text className="font-pretendard-semibold text-[14px] text-[#283346]">
                                        내 공동경비 미납액
                                      </Text>
                                      <Text className="font-pretendard-bold text-[21px] text-[#426DAE]">
                                        {formatWon(
                                          Math.max(
                                            0,
                                            (group.contributions.find(
                                              (item) => item.memberId === currentMemberId,
                                            )?.requiredAmount ?? 0) -
                                            (group.contributions.find(
                                              (item) => item.memberId === currentMemberId,
                                            )?.paidAmount ?? 0),
                                          ),
                                        )}
                                      </Text>
                                    </View>
                                    <Pressable
                                      onPress={() => void handleGroupTossTransfer()}
                                      disabled={groupTossBusy}
                                      accessibilityRole="button"
                                      className="min-h-[44px] flex-row items-center justify-center rounded-xl border border-[#BFD3EF] bg-white px-5 py-3 active:opacity-70"
                                    >
                                      {groupTossBusy ? (
                                        <ActivityIndicator size="small" color="#426DAE" />
                                      ) : (
                                        <Text className="font-pretendard-semibold text-[14px] text-[#426DAE]">
                                          토스로 송금하기  ↗
                                        </Text>
                                      )}
                                    </Pressable>
                                  </View>
                                  <Text className="font-pretendard text-[12px] text-[#8994A5]">
                                    송금 후 관리자가 실제 입금을 확인하면 납부 상태가 변경됩니다.
                                  </Text>
                                </View>
                              )}

                            <ContributionList
                              contributions={
                                group.contributions
                              }
                              managerMemberId={
                                group.managerMemberId
                              }
                              currentMemberId={
                                currentMemberId
                              }
                              memberNames={
                                memberNames
                              }
                              onConfirm={
                                isManager
                                  ? (item) => {
                                      setContributionToConfirm(
                                        item,
                                      );

                                      setContributionAmount(
                                        String(
                                          item.paidAmount,
                                        ),
                                      );
                                    }
                                  : undefined
                              }
                              onCancel={
                                isManager
                                  ? handleCancelContribution
                                  : undefined
                              }
                            />
                          </>
                        ) : (
                          <View className="rounded-xl bg-[#F7F9FC] px-4 py-4">
                            <Text className="font-pretendard text-[13px] leading-5 text-[#8A94A6]">
                              공동경비를 만들면 멤버별
                              분담금과 납부 현황을
                              확인할 수 있습니다.
                            </Text>
                          </View>
                        )}
                      </>
                    ) : (
                      <>
                        {/* =================================================
                            선결제 정산
                        ================================================= */}

                        <View className="flex-row flex-wrap items-center justify-between gap-3">
                          <View className="gap-1">
                            <Text className="font-pretendard-semibold text-[19px] text-[#283346]">
                              선결제 정산
                            </Text>

                            <Text className="font-pretendard text-[12px] text-[#8A94A6]">
                              대신 결제한 비용을
                              멤버들과 나누어 정산합니다.
                            </Text>
                          </View>

                          <Pressable
                            onPress={() => {
                              setEditingExpense(null);
                              setExpenseModalOpen(true);
                            }}
                            className="flex-row items-center gap-2 rounded-xl bg-[#6C93D6] px-4 py-3"
                          >
                            <IconPlus
                              size={15}
                              color="#FFFFFF"
                            />

                            <Text className="font-pretendard-semibold text-[13px] text-white">
                              지출 추가
                            </Text>
                          </Pressable>
                        </View>

                        {/* 선결제 내부 탭 */}

                        <View className="flex-row flex-wrap gap-2">
                          <SmallTabButton
                            label={`보낼 내역 ${pendingOutgoingCount}`}
                            active={
                              advanceTab === 'outgoing'
                            }
                            onPress={() =>
                              setAdvanceTab('outgoing')
                            }
                          />

                          <SmallTabButton
                            label={`받을 내역 ${pendingIncomingCount}`}
                            active={
                              advanceTab === 'incoming'
                            }
                            onPress={() =>
                              setAdvanceTab('incoming')
                            }
                          />

                          <SmallTabButton
                            label={`전체 지출 ${totalExpenseCount}`}
                            active={
                              advanceTab === 'expenses'
                            }
                            onPress={() =>
                              setAdvanceTab('expenses')
                            }
                          />
                        </View>

                        {/* 보낼 내역 */}

                        {advanceTab === 'outgoing' && (
                          <>
                            {outgoingTransfers.length === 0 ? (
                              <EmptyState
                                title="보낼 정산 내역이 없습니다."
                                description="다른 멤버가 선결제한 비용이 등록되면 이곳에 표시됩니다."
                              />
                            ) : (
                              <SettlementTransferCard
                                outgoingTransfers={
                                  outgoingTransfers
                                }
                                incomingTransfers={[]}
                                pendingOutgoingAmount={
                                  pendingOutgoingAmount
                                }
                                pendingIncomingAmount={0}
                                memberNames={memberNames}
                                expenseNames={expenseNames}
                                onTransfer={handleTossTransfer}
                              />
                            )}
                          </>
                        )}

                        {/* 받을 내역 */}

                        {advanceTab === 'incoming' && (
                          <>
                            {incomingTransfers.length === 0 ? (
                              <EmptyState
                                title="받을 정산 내역이 없습니다."
                                description="내가 먼저 결제한 비용이 등록되면 이곳에 표시됩니다."
                              />
                            ) : (
                              <SettlementTransferCard
                                outgoingTransfers={[]}
                                incomingTransfers={
                                  incomingTransfers
                                }
                                pendingOutgoingAmount={0}
                                pendingIncomingAmount={
                                  pendingIncomingAmount
                                }
                                memberNames={memberNames}
                                expenseNames={expenseNames}
                                onConfirm={(transfer) =>
                                  handleTransferStatus(
                                    transfer,
                                    'confirm',
                                  )
                                }
                                onCancel={(transfer) =>
                                  handleTransferStatus(
                                    transfer,
                                    'cancel',
                                  )
                                }
                              />
                            )}
                          </>
                        )}

                        {/* 전체 지출 */}

                        {advanceTab === 'expenses' && (
                          <SettlementExpenseList
                            expenses={
                              settlement.expenses
                            }
                            memberNames={memberNames}
                            onAdd={() => {
                              setEditingExpense(null);
                              setExpenseModalOpen(true);
                            }}
                            onPressExpense={(expense) => {
                              setEditingExpense(expense);
                              setExpenseModalOpen(true);
                            }}
                          />
                        )}
                      </>
                    )}
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {/* 송금 사실을 사용자가 직접 확인한 후 알림 전송 */}
      <Modal
        visible={paymentNoticeTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!paymentNoticeBusy) setPaymentNoticeTarget(null);
        }}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-4">
          <View className="w-full max-w-[420px] gap-4 rounded-2xl bg-white p-6">
            <Text className="font-pretendard-semibold text-[20px] text-text">
              송금 알림 보내기
            </Text>
            <Text className="font-pretendard text-[13px] leading-5 text-text-muted">
              토스 화면을 여는 것만으로 송금이 완료되지는 않습니다. 실제로 송금하셨다면 수취인에게 입금 확인 요청을 보내세요.
            </Text>
            <View className="flex-row gap-3">
              <Pressable
                disabled={paymentNoticeBusy}
                onPress={() => setPaymentNoticeTarget(null)}
                className="flex-1 items-center rounded-xl border border-[#DCE5F0] py-3"
              >
                <Text className="font-pretendard-medium text-[14px] text-[#64748B]">
                  아직 송금 안 함
                </Text>
              </Pressable>
              <Pressable
                disabled={paymentNoticeBusy}
                onPress={() => void handleSendPaymentNotice()}
                className="flex-1 items-center rounded-xl bg-[#6C93D6] py-3"
              >
                {paymentNoticeBusy ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text className="font-pretendard-semibold text-[14px] text-white">
                    송금했다고 알리기
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* =====================================================================
          공동경비 생성 / 수정 모달
      ===================================================================== */}

      <CreateSettlementGroupModal
        visible={groupModalOpen}
        onClose={() => setGroupModalOpen(false)}
        members={settlementMembers}
        group={settlement?.group ?? null}
        loading={membersLoading}
        onSubmit={saveGroup}
      />

      {/* =====================================================================
          지출 생성 / 수정 모달
      ===================================================================== */}

      <CreateSettlementExpenseModal
        visible={expenseModalOpen}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        members={settlementMembers}
        expense={editingExpense}
        hasGroupFund={!!settlement?.group}
        onSubmit={saveExpense}
      />

      {/* =====================================================================
          공동경비 납부 확인 모달
      ===================================================================== */}

      <Modal
        visible={!!contributionToConfirm}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setContributionToConfirm(null)
        }
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-4">
          <View className="w-full max-w-[420px] gap-4 rounded-2xl bg-white p-6">
            <Text className="font-pretendard-semibold text-[20px] text-text">
              공동경비 납부 확인
            </Text>

            <Text className="font-pretendard text-[13px] text-text-muted">
              실제 입금 내역을 확인한 뒤 누적 납부
              금액을 입력해 주세요.
            </Text>

            <TextInput
              value={contributionAmount}
              onChangeText={setContributionAmount}
              keyboardType="number-pad"
              placeholder="확인한 누적 납부액"
              placeholderTextColor="#A0A8B5"
              className="rounded-xl border border-[#DCE5F0] px-4 py-3 font-pretendard text-[15px]"
            />

            <View className="flex-row gap-3">
              <Pressable
                onPress={() =>
                  setContributionToConfirm(null)
                }
                disabled={contributionBusy}
                className="flex-1 items-center rounded-xl border border-[#DCE5F0] py-3"
              >
                <Text className="font-pretendard-medium text-[14px] text-[#64748B]">
                  취소
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  void handleConfirmContribution()
                }
                disabled={contributionBusy}
                className="flex-1 items-center rounded-xl bg-[#6C93D6] py-3"
              >
                <Text className="font-pretendard-semibold text-[14px] text-white">
                  {contributionBusy
                    ? '처리 중...'
                    : '입금 확인'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
}