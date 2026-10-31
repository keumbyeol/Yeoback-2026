
import { apiClient } from '@/api/client';

/* =========================================================
 * Planner
 * ======================================================= */


export type Planner = {
  plannerId: number;
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
  inviteCode: string;
  ownerNickname: string;
  totalBudget: number | null;
  coverImageUrl: string | null;
  region: string | null;

  // 여행 테마
  themes: string[];

  // 동행 유형
  companionType: string | null;

  // 공유 여행 미리보기 및 불러오기용 토큰
  shareToken?: string | null;
};


export type PlannerMember = {
  memberId: number;
  email: string;
  nickname: string;
  role: string; // 'Owner' | 'Member'
};

/* =========================================================
 * Travel Detail
 *
 * Timeline / Data / Note에서 공통으로 사용하는 일정 데이터
 * ======================================================= */

export type PlannerDetail = {
  detailId: number;

  // DB에 등록된 실제 장소
  placeType:
    | 'PLACE'
    | 'RESTAURANT'
    | 'ACCOMMODATION'
    | null;

  placeId: number | null;

  // 백엔드에서 실제 장소 또는 custom 값을 가공해서 내려주는 값
  placeName: string | null;
  placeAddress: string | null;

  latitude: number | null;
  longitude: number | null;

  /**
   * 프론트에서 실제로 표시하는 최종 이미지 URL.
   *
   * 백엔드에서:
   * 1. 사용자가 직접 업로드한 customImageUrl
   * 2. 기존 장소 DB 이미지
   *
   * 순서로 결정해서 내려준다.
   */
  imageUrl: string | null;

  // 일정 공통 정보
  customTag: string | null;
  duration: string | null;
  time: string | null;
  price: string | null;
  currency: string | null;
  dayNumber: number;
  travelOrder: number;

  /**
   * detail 단위 메모.
   *
   * Note 전체 문서는 Planner.noteContent를 사용하고,
   * 이 memo는 기존 detail 메모 보존용으로 유지한다.
   */
  memo: string | null;
};

/* =========================================================
 * Image Upload
 * ======================================================= */

/**
 * backend:
 * POST /api/uploads/images
 *
 * response:
 * {
 *   imageUrl: string
 * }
 */
export type ImageUploadResponse = {
  imageUrl: string;
};

/**
 * expo-image-picker 결과를 업로드할 때 사용하는 값.
 *
 * web:
 * - file을 넘기는 방식 사용 가능
 *
 * native:
 * - uri / name / type 형태로 FormData에 추가
 */
export type UploadImageFile = {
  uri: string;
  name?: string;
  type?: string;
};

/* =========================================================
 * Note
 *
 * Planner 전체에 속하는 자유 문서.
 * plain text도 가능하지만,
 * 현재는 JSON.stringify(blocks) 형태로 사용.
 * ======================================================= */

export type UpdateNotePayload = {
  noteContent: string;
};

export type NoteResponse = {
  plannerId: number;
  noteContent: string;
};

/* =========================================================
 * Expense
 *
 * TravelDetail과는 별개의 지출 데이터.
 * 현재 DataScreen에서는 사용하지 않음.
 * ======================================================= */

export type ExpenseCategory =
  | '숙소'
  | '식비'
  | '교통'
  | '관광'
  | '기타';

export type PlannerExpense = {
  expenseId: number;
  date: string | null;
  time: string | null;
  place: string | null;
  amount: number | null;
  category: ExpenseCategory | null;
  memo: string | null;
  itemOrder: number | null;
};

/* =========================================================
 * Planner Detail Response
 *
 * Timeline / Data / Note가 모두 같은 getPlanner() 결과를 사용한다.
 *
 * - details:
 *   세 템플릿이 공유하는 TravelDetail
 *
 * - noteContent:
 *   Note의 자유 문서(JSON 문자열)
 *
 * - coverImageUrl:
 *   Planner 타입에 포함되어 있으므로 여기에도 자동 포함
 * ======================================================= */

export type PlannerWithDetails =
  Planner & {
    noteContent: string | null;
    details: PlannerDetail[];
    members: PlannerMember[];

    // 기존 백엔드 응답 호환을 위해 유지
    expenses: PlannerExpense[];
  };

/* =========================================================
 * Planner Payload
 * ======================================================= */

/**
 * 플래너 생성용 payload.
 *
 * coverImageUrl은 생성 단계에서는 없어도 된다.
 * 이후 여행 목록 화면에서 이미지를 업로드하고
 * updatePlanner()로 설정 가능하다.
 */
export type CreatePlannerPayload = {
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
  totalBudget?: number;

  /**
   * 여행 대표 이미지.
   */
  coverImageUrl?: string;

  // 여행 테마 (복수 선택)
  themes?: string[];

  // 동행 유형 (단일 선택)
  companionType?: string | null;
};

/**
 * 플래너 수정용 payload.
 *
 * 현재 백엔드 UpdateRequest / Planner.update() 구조상
 * 부분 업데이트가 아니라 기존 값 전체를 다시 보내는 방식이다.
 *
 * 따라서 제목만 수정하거나 대표 이미지만 수정하더라도:
 *
 * - title
 * - startDate
 * - endDate
 * - shared
 * - totalBudget
 *
 * 값을 같이 보내야 기존 값이 null / false로 덮어써지지 않는다.
 */
export type UpdatePlannerPayload = {
  title: string;
  startDate: string;
  endDate: string;
  shared: boolean;
  totalBudget?: number | null;

  /**
   * 여행 대표 이미지.
   *
   * undefined
   * -> 요청 body에 값이 없을 수 있음
   * -> 백엔드 updateCoverImageUrl(null)은 기존 이미지 유지
   *
   * ''
   * -> 대표 이미지 삭제
   *
   * URL
   * -> 대표 이미지 변경
   */
  coverImageUrl?: string;

  /**
   * 여행 테마 (복수 선택).
   *
   * undefined:
   * - 요청에 포함하지 않음
   * - 백엔드에서 기존 테마 유지
   *
   * []:
   * - 선택된 테마 전체 삭제
   */
  themes?: string[];

  /**
   * 동행 유형 (단일 선택).
   *
   * undefined:
   * - 요청에 포함하지 않음
   * - 백엔드에서 기존 값 유지
   */
  companionType?: string | null;
};

/* =========================================================
 * TravelDetail Payload
 *
 * Timeline / Data / Note가 동일한 detail을 사용
 * ======================================================= */

export type AddDetailPayload = {
  /**
   * 실제 DB 장소:
   * placeType + placeId 사용
   *
   * 자유 입력 일정:
   * customTitle (+ customLocation) 사용
   */
  placeType?:
    | 'PLACE'
    | 'RESTAURANT'
    | 'ACCOMMODATION';

  placeId?: number;
  customTitle?: string;
  customLocation?: string;

  // 숙소 / 식당 / 교통 / 관광 / 기타
  customTag?: string;

  duration?: string;

  // Timeline / Data 공통 시간
  time?: string;

  price?: string;
  currency?: string;
  dayNumber: number;
  travelOrder: number;

  // detail 단위 memo
  memo?: string;

  /**
   * 사용자가 직접 업로드한 이미지 URL.
   *
   * 먼저 uploadPlannerImage()로 이미지를 서버에 업로드한 뒤,
   * 반환된 imageUrl을 이 값으로 넣어서 addDetail() 하면 된다.
   */
  customImageUrl?: string;
};

export type UpdateDetailPayload = {
  dayNumber: number;
  travelOrder: number;
  customTitle?: string;
  customLocation?: string;
  customTag?: string;
  duration?: string;
  time?: string;
  price?: string;
  currency?: string;

  // 기존 detail memo 값 보존용
  memo?: string;

  /**
   * 사용자 직접 업로드 이미지.
   *
   * undefined:
   * - 요청에 포함하지 않음
   * - 기존 이미지 유지
   *
   * '':
   * - 백엔드에서 사용자 업로드 이미지 제거
   *
   * URL:
   * - 해당 이미지로 변경
   */
  customImageUrl?: string;
};

/* =========================================================
 * Expense Payload
 * ======================================================= */

type AddExpensePayload = {
  date?: string;
  time?: string;
  place?: string;
  amount?: number;
  category?: ExpenseCategory;
  memo?: string;
  itemOrder?: number;
};

type UpdateExpensePayload =
  AddExpensePayload;

/* =========================================================
 * Planner API
 * ======================================================= */

/**
 * 내가 만든 여행 목록.
 *
 * 각 Planner에 coverImageUrl이 포함된다.
 */
export async function getMyPlanners() {
  const { data } =
    await apiClient.get<Planner[]>(
      '/api/planners',
    );

  return data;
}

/**
 * 내가 참여 중인 여행 목록.
 */
export async function getJoinedPlanners() {
  const { data } =
    await apiClient.get<Planner[]>(
      '/api/planners/joined',
    );

  return data;
}

/**
 * 공개된 여행 목록.
 */
export async function getSharedPlanners() {
  const { data } =
    await apiClient.get<Planner[]>(
      '/api/planners/shared',
    );

  return data;
}

/**
 * 여행 생성.
 */
export async function createPlanner(
  payload: CreatePlannerPayload,
) {
  const { data } =
    await apiClient.post<Planner>(
      '/api/planners',
      payload,
    );

  return data;
}

/**
 * Timeline / Data / Note 공통 조회.
 *
 * Note에서는:
 * - data.noteContent
 * - data.details
 *
 * 를 같이 사용한다.
 *
 * 여행 대표 이미지는:
 * - data.coverImageUrl
 *
 * 로 조회 가능하다.
 */
export async function getPlanner(
  plannerId: number,
) {
  const { data } =
    await apiClient.get<PlannerWithDetails>(
      `/api/planners/${plannerId}`,
    );

  return data;
}

/**
 * 여행 정보 수정.
 *
 * 현재 백엔드가 부분 업데이트 방식이 아니므로
 * title/startDate/endDate/shared/totalBudget을
 * 기존 값까지 포함해서 보내는 것을 권장한다.
 */
export async function updatePlanner(
  plannerId: number,
  payload: UpdatePlannerPayload,
) {
  const { data } =
    await apiClient.put<Planner>(
      `/api/planners/${plannerId}`,
      payload,
    );

  return data;
}

/**
 * 여행 삭제.
 */
export async function deletePlanner(
  plannerId: number,
) {
  await apiClient.delete(
    `/api/planners/${plannerId}`,
  );
}

/**
 * 여행 템플릿 복사.
 *
 * 백엔드에서 coverImageUrl도 같이 복사한다.
 */
export async function copyPlanner(
  plannerId: number,
) {
  const { data } =
    await apiClient.post<Planner>(
      `/api/planners/${plannerId}/copy`,
    );

  return data;
}

/* =========================================================
 * Image Upload API
 *
 * backend:
 * POST /api/uploads/images
 * multipart/form-data
 *
 * field name:
 * file
 *
 * 이 API는:
 * - TravelDetail 이미지
 * - Planner 대표 이미지
 *
 * 양쪽에서 공통으로 사용할 수 있다.
 * ======================================================= */

/**
 * React Native / Expo용 이미지 업로드.
 *
 * 사용 예:
 *
 * const result =
 *   await ImagePicker.launchImageLibraryAsync(...)
 *
 * const asset = result.assets[0]
 *
 * const { imageUrl } =
 *   await uploadPlannerImage({
 *     uri: asset.uri,
 *     name:
 *       asset.fileName ??
 *       'planner-image.jpg',
 *     type:
 *       asset.mimeType ??
 *       'image/jpeg',
 *   })
 */
export async function uploadPlannerImage(
  file: UploadImageFile,
) {
  const formData =
    new FormData();

  formData.append(
    'file',
    {
      uri:
        file.uri,

      name:
        file.name ??
        `planner-image-${Date.now()}.jpg`,

      type:
        file.type ??
        'image/jpeg',
    } as any,
  );

  const { data } =
    await apiClient.post<ImageUploadResponse>(
      '/api/uploads/images',
      formData,
      {
        headers: {
          'Content-Type':
            'multipart/form-data',
        },
      },
    );

  return data;
}

/**
 * 웹에서 File 객체를 직접 업로드하고 싶을 때 사용.
 *
 * Expo Web에서 file 객체를 얻을 수 있는 경우:
 *
 * await uploadPlannerImageFile(file)
 */
export async function uploadPlannerImageFile(
  file: File,
) {
  const formData =
    new FormData();

  formData.append(
    'file',
    file,
  );

  const { data } =
    await apiClient.post<ImageUploadResponse>(
      '/api/uploads/images',
      formData,
      {
        headers: {
          'Content-Type':
            'multipart/form-data',
        },
      },
    );

  return data;
}

/* =========================================================
 * Note API
 *
 * 저장 버튼 없이 debounce 자동저장에 사용.
 *
 * backend:
 * PUT /api/planners/{plannerId}/note
 * ======================================================= */

export async function updateNote(
  plannerId: number,
  payload: UpdateNotePayload,
) {
  const { data } =
    await apiClient.put<NoteResponse>(
      `/api/planners/${plannerId}/note`,
      payload,
    );

  return data;
}

/* =========================================================
 * Planner Member API
 * ======================================================= */

export async function joinPlanner(
  inviteCode: string,
) {
  const { data } =
    await apiClient.post<Planner>(
      '/api/planners/join',
      {
        inviteCode,
      },
    );

  return data;
}

export async function removeMember(
  plannerId: number,
  targetEmail: string,
) {
  await apiClient.delete(
    `/api/planners/${plannerId}/members/${encodeURIComponent(
      targetEmail,
    )}`,
  );
}

export async function leavePlanner(
  plannerId: number,
) {
  await apiClient.delete(
    `/api/planners/${plannerId}/leave`,
  );
}

/* =========================================================
 * TravelDetail API
 *
 * Timeline / Data 공통 CRUD
 *
 * NoteCard는 이 detailId를 참조한다.
 * ======================================================= */

export async function addDetail(
  plannerId: number,
  payload: AddDetailPayload,
) {
  const { data } =
    await apiClient.post<PlannerDetail>(
      `/api/planners/${plannerId}/details`,
      payload,
    );

  return data;
}

export async function updateDetail(
  detailId: number,
  payload: UpdateDetailPayload,
) {
  const { data } =
    await apiClient.put<PlannerDetail>(
      `/api/planners/details/${detailId}`,
      payload,
    );

  return data;
}

export async function deleteDetail(
  detailId: number,
) {
  await apiClient.delete(
    `/api/planners/details/${detailId}`,
  );
}

/* =========================================================
 * Expense API
 *
 * 현재 Timeline / Data / Note와 자동 연동하지 않음.
 *
 * 추후 별도 지출 기능을 만들 때 사용 가능.
 * ======================================================= */

export async function addExpense(
  plannerId: number,
  payload: AddExpensePayload,
) {
  const { data } =
    await apiClient.post<PlannerExpense>(
      `/api/planners/${plannerId}/expenses`,
      payload,
    );

  return data;
}

export async function updateExpense(
  expenseId: number,
  payload: UpdateExpensePayload,
) {
  const { data } =
    await apiClient.put<PlannerExpense>(
      `/api/planners/expenses/${expenseId}`,
      payload,
    );

  return data;
}

export async function deleteExpense(
  expenseId: number,
) {
  await apiClient.delete(
    `/api/planners/expenses/${expenseId}`,
  );
}
