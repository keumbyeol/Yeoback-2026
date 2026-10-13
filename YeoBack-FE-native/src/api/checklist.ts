
import { apiClient } from '@/api/client';

export interface Checklist {
  checklistId: number;
  plannerId: number;
  content: string;
  checked: boolean;
  sortOrder: number;
}

export interface CreateChecklistRequest {
  content: string;
}

export interface UpdateChecklistRequest {
  content?: string;
  checked?: boolean;
}

const checklistUrl = (plannerId: number) =>
  `/api/planners/${plannerId}/checklist`;

// 체크리스트 목록 조회
export async function getChecklist(
  plannerId: number
): Promise<Checklist[]> {
  const { data } = await apiClient.get<Checklist[]>(
    checklistUrl(plannerId)
  );

  return data;
}

// 체크리스트 항목 추가
export async function createChecklist(
  plannerId: number,
  content: string
): Promise<Checklist> {
  const { data } = await apiClient.post<Checklist>(
    checklistUrl(plannerId),
    { content }
  );

  return data;
}

// 체크리스트 항목 수정 및 완료 상태 변경
export async function updateChecklist(
  plannerId: number,
  checklistId: number,
  request: UpdateChecklistRequest
): Promise<Checklist> {
  const { data } = await apiClient.patch<Checklist>(
    `${checklistUrl(plannerId)}/${checklistId}`,
    request
  );

  return data;
}

// 체크리스트 항목 삭제
export async function deleteChecklist(
  plannerId: number,
  checklistId: number
): Promise<void> {
  await apiClient.delete(
    `${checklistUrl(plannerId)}/${checklistId}`
  );
}
