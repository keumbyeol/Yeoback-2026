
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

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
      } catch (error) {
        console.error(
          '[PlannerShare] 여행 공유 실패:',
          error,
        );

        showToast(
          'error',
          '여행을 공유하지 못했습니다. 다시 시도해 주세요.',
        );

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
