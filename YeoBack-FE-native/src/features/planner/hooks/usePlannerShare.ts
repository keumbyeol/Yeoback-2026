
import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';

import {
  createPlannerShare,
  type PlannerShareResponse,
} from '@/api/plannerShare';

export function usePlannerShare() {
  const [sharing, setSharing] = useState(false);

  const sharePlanner = useCallback(
    async (
      plannerId: number,
    ): Promise<PlannerShareResponse | null> => {
      if (sharing) return null;

      setSharing(true);

      try {
        const result = await createPlannerShare(plannerId);

        const message =
          '여행 공유 링크가 생성되었습니다.';

        if (Platform.OS === 'web') {
          window.alert(message);
        } else {
          Alert.alert('여행 공유', message);
        }

        return result;
      } catch (error) {
        console.error('여행 공유 실패:', error);

        const message =
          '여행을 공유하지 못했습니다. 다시 시도해 주세요.';

        if (Platform.OS === 'web') {
          window.alert(message);
        } else {
          Alert.alert('공유 실패', message);
        }

        return null;
      } finally {
        setSharing(false);
      }
    },
    [sharing],
  );

  return {
    sharing,
    sharePlanner,
  };
}
