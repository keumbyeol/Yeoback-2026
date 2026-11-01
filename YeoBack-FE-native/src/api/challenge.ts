
import { Platform } from 'react-native';
import { apiClient } from '@/api/client';

// ============================================
// 챌린지 타입
// ============================================

export type ChallengeRegionStatus =
  | 'LOCKED'
  | 'REVEALABLE'
  | 'REVEALED';

export type ChallengeType =
  | 'NATIONWIDE'
  | 'SEOUL'
  | 'PHOTO_CHECKLIST'
  | (string & {});

export type ChallengeSubmissionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

export type ChallengeItemStatus =
  | 'NOT_SUBMITTED'
  | ChallengeSubmissionStatus;

// ============================================
// 챌린지 응답 타입
// ============================================

export type ChallengeSummary = {
  challengeId: number;
  title: string;
  description: string | null;
  challengeType: ChallengeType;
  targetCount: number;
  badgeImageUrl: string | null;
  coverImageUrl: string | null;
  revealedCount: number;
  revealableCount: number;
  progressPercent: number;
  completed: boolean;
  completedAt: string | null;
};

export type ChallengeRegion = {
  regionId: number;
  regionCode: string;
  regionName: string;
  displayOrder: number | null;
  status: ChallengeRegionStatus;
  revealedAt: string | null;
};

export type ChallengeMapRegion = {
  mapRegionId: number;
  regionCode: string;
  regionName: string;
  svgPath: string;
  illustrationImageUrl: string | null;
  fillColor: string | null;
  displayOrder: number | null;
};

export type ChallengeMapTemplate = {
  mapTemplateId: number;
  name: string;
  backgroundImageUrl: string | null;
  viewBox: string;
  regions: ChallengeMapRegion[];
};

export type ChallengeItem = {
  itemId: number;
  itemCode: string;
  itemName: string;
  description: string | null;
  imageUrl: string | null;
  verificationGuide: string | null;
  displayOrder: number | null;
  status: ChallengeItemStatus;
  submissionId: number | null;
  submittedImageUrl: string | null;
  rejectionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
};

export type ChallengeSubmission = {
  submissionId: number;
  challengeId: number;
  itemId: number;
  userId: number;
  itemName: string;
  imageUrl: string;
  status: ChallengeSubmissionStatus;
  rejectionReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
};

export type ChallengeDetail = ChallengeSummary & {
  regions: ChallengeRegion[];
  mapTemplate: ChallengeMapTemplate | null;
  items: ChallengeItem[];
};

// ============================================
// 챌린지 이미지 업로드 타입
// ============================================

export type ChallengeImageFile = {
  uri: string;
  name: string;
  type: string;
  file?: File;
};

export type ChallengeImageUploadResponse = {
  imageUrl: string;
};

// ============================================
// 지역 공개 응답 타입
// ============================================

export type ChallengeRevealResponse = {
  challengeId: number;
  regionId: number;
  regionCode: string;
  regionName: string;
  revealedAt: string;
  revealedCount: number;
  progressPercent: number;
  completed: boolean;
  completedAt: string | null;
};

// ============================================
// 챌린지 목록 조회
// GET /api/challenges
// ============================================

export async function getChallenges(): Promise<ChallengeSummary[]> {
  const response = await apiClient.get<ChallengeSummary[]>(
    '/api/challenges'
  );

  return response.data;
}

// ============================================
// 챌린지 상세 조회
// GET /api/challenges/{challengeId}
// ============================================

export async function getChallenge(
  challengeId: number
): Promise<ChallengeDetail> {
  const response = await apiClient.get<ChallengeDetail>(
    `/api/challenges/${challengeId}`
  );

  return response.data;
}

// ============================================
// 챌린지 지역 공개
// POST /api/challenges/{challengeId}/regions/{regionId}/reveal
// ============================================

export async function revealChallengeRegion(
  challengeId: number,
  regionId: number
): Promise<ChallengeRevealResponse> {
  const response = await apiClient.post<ChallengeRevealResponse>(
    `/api/challenges/${challengeId}/regions/${regionId}/reveal`
  );

  return response.data;
}

// ============================================
// 챌린지 전용 인증 사진 업로드
// POST /api/uploads/challenge-images
//
// multipart/form-data
// field: file
//
// 반환값: 업로드된 이미지 URL
// ============================================

export async function uploadChallengeImage(
  image: ChallengeImageFile
): Promise<string> {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    if (!image.file) {
      throw new Error('업로드할 이미지 파일이 없습니다.');
    }

    formData.append('file', image.file);
  } else {
    formData.append(
      'file',
      {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as any
    );
  }

  const response =
    await apiClient.post<ChallengeImageUploadResponse>(
      '/api/uploads/challenge-images',
      formData,
      Platform.OS === 'web'
        ? {
            headers: {
              'Content-Type': undefined,
            },
          }
        : {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
    );

  const imageUrl = response.data?.imageUrl;

  if (!imageUrl) {
    throw new Error(
      '서버에서 이미지 URL을 반환하지 않았습니다.'
    );
  }

  return imageUrl;
}

// ============================================
// 챌린지 사진 인증 요청
// POST /api/challenges/{challengeId}/items/{itemId}/submissions
//
// 챌린지 전용 이미지 업로드 API에서 받은
// imageUrl을 전달합니다.
// ============================================

export async function submitChallengePhoto(
  challengeId: number,
  itemId: number,
  imageUrl: string
): Promise<ChallengeSubmission> {
  const response = await apiClient.post<ChallengeSubmission>(
    `/api/challenges/${challengeId}/items/${itemId}/submissions`,
    {
      imageUrl,
    }
  );

  return response.data;
}

// ============================================
// 내 챌린지 사진 인증 내역 조회
// GET /api/challenges/{challengeId}/submissions/me
// ============================================

export async function getMyChallengeSubmissions(
  challengeId: number
): Promise<ChallengeSubmission[]> {
  const response = await apiClient.get<ChallengeSubmission[]>(
    `/api/challenges/${challengeId}/submissions/me`
  );

  return response.data;
}
