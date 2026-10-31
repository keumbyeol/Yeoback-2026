
import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';

import axios from 'axios';

import {
  acceptEmailInvitation,
  getEmailInvitationPreview,
  rejectEmailInvitation,
  type EmailInvitationPreview,
} from '@/api/companion';

import { useAuth } from '@/lib/auth/AuthContext';

import {
  Toast,
  useToast,
} from '@/common/components/feedback/Toast';

import {
  setActivePlannerIdImmediate,
} from '@/features/planner/hooks/useActivePlanner';

export default function AcceptEmailInviteScreen() {
  const router = useRouter();

  const { token: tokenParam } =
    useLocalSearchParams<{
      token?: string | string[];
    }>();

  const token =
    typeof tokenParam === 'string'
      ? tokenParam.trim()
      : Array.isArray(tokenParam)
        ? tokenParam[0]?.trim() ?? ''
        : '';

  const {
    isAuthenticated,
    isLoading: authLoading,
    user,
  } = useAuth();

  const {
    toast,
    showToast,
  } = useToast();

  const [preview, setPreview] =
    useState<EmailInvitationPreview | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState('');

  const submittingRef = useRef(false);

  // ===========================================================================
  // 오류 메시지
  // ===========================================================================

  const getErrorMessage = (
    error: unknown,
    fallback: string,
  ): string => {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data as
        | { message?: string }
        | undefined;

      return responseData?.message ?? fallback;
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return fallback;
  };

  // ===========================================================================
  // 초대 정보 조회
  // ===========================================================================

  const refresh = useCallback(async () => {
    if (!token) {
      setPreview(null);
      setError('초대 링크가 올바르지 않습니다.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result =
        await getEmailInvitationPreview(token);

      setPreview(result);
    } catch (e) {
      setPreview(null);

      setError(
        getErrorMessage(
          e,
          '초대 정보를 불러오지 못했습니다.',
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // ===========================================================================
  // 플래너 이동
  // ===========================================================================

  const goToPlanner = async (
    plannerId: number,
  ): Promise<void> => {
    if (
      !Number.isSafeInteger(plannerId) ||
      plannerId <= 0
    ) {
      throw new Error(
        '초대는 처리되었지만 플래너 ID를 확인하지 못했습니다.',
      );
    }

    // 여행 목록에서 플래너를 여는 방식과 동일하게 처리
    await setActivePlannerIdImmediate(plannerId);

    // 활성 플래너 설정 후 실제 타임라인으로 이동
    router.replace('/planner/schedule/timeline');
  };

  // ===========================================================================
  // 로그인 / 회원가입
  // ===========================================================================

  const goToLogin = () => {
    if (!token) {
      showToast('초대 링크가 올바르지 않습니다.');
      return;
    }

    router.push({
      pathname: '/auth/login',
      params: { token },
    });
  };

  const goToSignup = () => {
    if (!token) {
      showToast('초대 링크가 올바르지 않습니다.');
      return;
    }

    router.push({
      pathname: '/auth/signup',
      params: { token },
    });
  };

  // ===========================================================================
  // 초대 수락 / 거절
  // ===========================================================================

  const handleDecision = async (
    accept: boolean,
  ) => {
    if (
      !token ||
      submittingRef.current ||
      !isAuthenticated
    ) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      if (accept) {
        // 1. 서버에서 초대 수락 및 멤버 등록
        const invitation =
          await acceptEmailInvitation(token);

        // 2. 응답에 포함된 플래너 ID 확인
        const plannerId =
          Number(invitation.plannerId);

        if (
          !Number.isSafeInteger(plannerId) ||
          plannerId <= 0
        ) {
          showToast(
            '초대는 수락되었지만 플래너 정보를 확인하지 못했습니다.',
          );

          // 수락은 성공했으므로 여행 목록에서 확인 가능
          router.replace('/global/trips');
          return;
        }

        // 3. 활성 플래너 지정 후 타임라인 이동
        await goToPlanner(plannerId);
      } else {
        // 서버에서 초대 거절
        await rejectEmailInvitation(token);

        showToast('여행 초대를 거절했습니다.');

        router.replace('/global/trips');
      }
    } catch (e) {
      showToast(
        getErrorMessage(
          e,
          '초대를 처리하지 못했습니다.',
        ),
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // ===========================================================================
  // 화면
  // ===========================================================================

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 20,
          paddingVertical: 48,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-[440px] rounded-[16px] border border-border bg-white px-8 py-10">
          <Text className="font-nanum text-[28px] text-text">
            여행 초대
          </Text>

          {loading || authLoading ? (
            <ActivityIndicator
              className="mt-10"
            />
          ) : error ? (
            <>
              <Text className="mt-6 font-pretendard text-[14px] text-red-600">
                {error}
              </Text>

              <Pressable
                onPress={() => {
                  void refresh();
                }}
                className="mt-5 items-center rounded-lg border border-border py-3"
              >
                <Text className="font-pretendard text-text">
                  다시 시도
                </Text>
              </Pressable>
            </>
          ) : preview ? (
            <>
              <Text className="mt-7 font-pretendard text-[17px] text-text">
                {preview.inviterNickname}님이 여행에 초대했습니다.
              </Text>

              <Text className="mt-3 font-pretendard text-[20px] text-text">
                {preview.plannerTitle}
              </Text>

              {preview.status === 'ACCEPTED' ? (
                <>
                  <Text className="mt-6 font-pretendard text-[14px] text-text-muted">
                    이미 수락한 여행 초대입니다.
                  </Text>

                  <Pressable
                    onPress={() => {
                      router.replace('/global/trips');
                    }}
                    className="mt-6 items-center rounded-lg bg-[#173C76] py-3"
                  >
                    <Text className="font-pretendard text-white">
                      여행 목록에서 확인
                    </Text>
                  </Pressable>
                </>
              ) : preview.status !== 'PENDING' ? (
                <Text className="mt-6 font-pretendard text-[14px] text-text-muted">
                  이미 처리된 초대입니다. ({preview.status})
                </Text>
              ) : !isAuthenticated ? (
                <>
                  <Text className="mt-6 font-pretendard text-[14px] text-text-muted">
                    초대받은 이메일 계정으로 로그인하거나
                    회원가입해주세요.
                  </Text>

                  <Pressable
                    onPress={goToLogin}
                    className="mt-6 items-center rounded-lg bg-[#173C76] py-3"
                  >
                    <Text className="font-pretendard text-white">
                      로그인
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={goToSignup}
                    className="mt-3 items-center rounded-lg border border-border py-3"
                  >
                    <Text className="font-pretendard text-text">
                      회원가입
                    </Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text className="mt-6 font-pretendard text-[13px] text-text-muted">
                    로그인 계정: {user?.email ?? '확인 중'}
                  </Text>

                  <Text className="mt-2 font-pretendard text-[13px] text-text-muted">
                    초대받은 이메일과 계정이 일치해야
                    수락할 수 있습니다.
                  </Text>

                  <Pressable
                    disabled={submitting}
                    onPress={() => {
                      void handleDecision(true);
                    }}
                    className="mt-6 items-center rounded-lg bg-[#173C76] py-3"
                    style={{
                      opacity: submitting ? 0.5 : 1,
                    }}
                  >
                    <Text className="font-pretendard text-white">
                      {submitting
                        ? '처리 중...'
                        : '초대 수락'}
                    </Text>
                  </Pressable>

                  <Pressable
                    disabled={submitting}
                    onPress={() => {
                      void handleDecision(false);
                    }}
                    className="mt-3 items-center rounded-lg border border-border py-3"
                    style={{
                      opacity: submitting ? 0.5 : 1,
                    }}
                  >
                    <Text className="font-pretendard text-text">
                      거절
                    </Text>
                  </Pressable>
                </>
              )}
            </>
          ) : null}

          <Pressable
            onPress={() => {
              router.replace('/global/trips');
            }}
            className="mt-7 items-center"
          >
            <Text className="font-pretendard text-[13px] text-text-muted">
              여행 목록으로
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {toast ? (
        <Toast
          key={toast.key}
          message={toast.message}
        />
      ) : null}
    </View>
  );
}
