
import { apiClient } from '@/api/client';
import type { Planner, PlannerDetail } from './planner';

// 공유 링크 생성 응답
export type PlannerShareResponse = {
  shareToken: string;
  sharePath: string;
};

// 읽기 전용 타임라인 미리보기 데이터
export type PlannerSharePreview = {
  title: string;
  startDate: string;
  endDate: string;
  ownerNickname: string;
  totalBudget: number | null;
  coverImageUrl: string | null;
  region: string | null;
  themes: string[];
  companionType: string | null;
  details: PlannerDetail[];
  readOnly: boolean;
};

// 공유 링크 생성
export async function createPlannerShare(
  plannerId: number,
) {
  const { data } =
    await apiClient.post<PlannerShareResponse>(
      `/api/planners/${plannerId}/share`,
    );

  return data;
}

// 공유된 여행 미리보기
// 조회만 수행하며 저장하지 않음
export async function getPlannerSharePreview(
  shareToken: string,
) {
  const { data } =
    await apiClient.get<PlannerSharePreview>(
      `/api/planners/share/${encodeURIComponent(shareToken)}`,
    );

  return data;
}

// 공유된 여행을 내 플래너로 불러오기
export async function importSharedPlanner(
  shareToken: string,
) {
  const { data } =
    await apiClient.post<Planner>(
      `/api/planners/share/${encodeURIComponent(shareToken)}/import`,
    );

  return data;
}

// 공유 링크 비활성화
export async function revokePlannerShare(
  plannerId: number,
) {
  await apiClient.delete(
    `/api/planners/${plannerId}/share`,
  );
}
