
import { apiClient } from '@/api/client';

export type ChallengeRegionStatus =
  | 'LOCKED'
  | 'REVEALABLE'
  | 'REVEALED';

export type ChallengeType = 'NATIONWIDE' | 'SEOUL' | (string & {});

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
  displayOrder: number;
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
  displayOrder: number;
};

export type ChallengeMapTemplate = {
  mapTemplateId: number;
  name: string;
  backgroundImageUrl: string | null;
  viewBox: string;
  regions: ChallengeMapRegion[];
};

export type ChallengeDetail = ChallengeSummary & {
  regions: ChallengeRegion[];
  mapTemplate: ChallengeMapTemplate | null;
};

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

export async function getChallenges(): Promise<ChallengeSummary[]> {
  const response = await apiClient.get<ChallengeSummary[]>('/api/challenges');
  return response.data;
}

export async function getChallenge(
  challengeId: number
): Promise<ChallengeDetail> {
  const response = await apiClient.get<ChallengeDetail>(
    `/api/challenges/${challengeId}`
  );
  return response.data;
}

export async function revealChallengeRegion(
  challengeId: number,
  regionId: number
): Promise<ChallengeRevealResponse> {
  const response = await apiClient.post<ChallengeRevealResponse>(
    `/api/challenges/${challengeId}/regions/${regionId}/reveal`
  );
  return response.data;
}
