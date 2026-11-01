
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import axios from 'axios';

import {
  createPlannerShare,
  type PlannerShareResponse,
} from '@/api/plannerShare';

export type PlannerShareToast = {
  id: number;
  type: 'success' | 'error';
  message: string;
} | null;

export function usePlannerShare() {
  const [sharing, setSharing] = useState(false);

  const [toast, setToast] =
    useState<PlannerShareToast>(null);

  const sharingRef = useRef(false);
  const toastIdRef = useRef(0);

  const toastTimerRef = useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);

  const clearToast = useCallback(() => {
    if (toastTimerRef.current !== undefined) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = undefined;
    }

    setToast(null);
  }, []);

  const showToast = useCallback(
    (
      type: 'success' | 'error',
      message: string,
    ) => {
      if (toastTimerRef.current !== undefined) {
        clearTimeout(toastTimerRef.current);
      }

      toastIdRef.current += 1;

      setToast({
        id: toastIdRef.current,
        type,
        message,
      });

      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = undefined;
      }, 3000);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== undefined) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const sharePlanner = useCallback(
    async (
      plannerId: number,
    ): Promise<PlannerShareResponse | null> => {
      if (sharingRef.current) {
        return null;
      }

      sharingRef.current = true;
      setSharing(true);

      try {
        const result =
          await createPlannerShare(plannerId);

        showToast(
          'success',
          '여행이 성공적으로 공유되었습니다.',
        );

        return result;
      } catch (error: unknown) {
        let errorMessage =
          '여행을 공유하지 못했습니다. 다시 시도해 주세요.';

        if (axios.isAxiosError(error)) {
          const responseData = error.response?.data;

          const serverMessage =
            typeof responseData === 'string'
              ? responseData
              : typeof responseData?.message === 'string'
                ? responseData.message
                : '';

          const isOwnerPermissionError =
            serverMessage.includes('공유 권한이 없습니다') ||
            serverMessage.includes('공유 권한이 없습니다.');

          if (isOwnerPermissionError) {
            errorMessage =
              '플래너 소유자만 공유할 수 있습니다.';
          } else if (error.response?.status === 403) {
            errorMessage =
              '해당 플래너를 공유할 권한이 없습니다.';
          }
        }

        // console.error를 사용하지 않아
        // Expo 개발 환경의 오류 오버레이를 방지합니다.
        showToast('error', errorMessage);

        return null;
      } finally {
        sharingRef.current = false;
        setSharing(false);
      }
    },
    [showToast],
  );

  return {
    sharing,
    sharePlanner,
    toast,
    clearToast,
  };
}
