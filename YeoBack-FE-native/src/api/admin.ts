import { apiClient } from '@/api/client';

// ============================================================
// 공통 타입
// ============================================================

export type AdminTravelContentType =
  | 'place'
  | 'restaurant'
  | 'accommodation';

export type AdminTravelContentFilter =
  | 'all'
  | AdminTravelContentType;

export type ChallengeType =
  | 'NATIONWIDE'
  | 'SEOUL'
  | 'PHOTO_CHECKLIST'
  | (string & {});

export type ChallengeRegionStatus =
  | 'LOCKED'
  | 'REVEALABLE'
  | 'REVEALED';

export type ChallengeSubmissionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

export type ChallengeItemStatus =
  | 'NOT_SUBMITTED'
  | ChallengeSubmissionStatus;

// ============================================================
// 관리자 대시보드
// ============================================================

export interface AdminDashboardResponse {
  totalUsers: number;
  totalPlanners: number;
  totalPlaces: number;
  totalRestaurants: number;
  totalAccommodations: number;
  totalChallenges: number;
  activeChallenges: number;
}

export async function getAdminDashboard() {
  return apiClient.get<AdminDashboardResponse>(
    '/api/admin/dashboard'
  );
}

// ============================================================
// 관리자 여행지 관리 타입
// ============================================================

export interface AdminTravelContentItem {
  type: AdminTravelContentType;
  id: number;
  name: string;
  address: string | null;
  category: string | null;
  imageUrl: string | null;
}

export interface AdminTravelContentPageResponse {
  content: AdminTravelContentItem[];
  totalElements: number;
  page: number;
  size: number;
  totalPages: number;
}

export interface AdminTravelContentDetail {
  type: AdminTravelContentType;
  id: number;
  name: string;
  address: string | null;
  category: string | null;
  description: string | null;
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  externalPlaceId: string | null;
  contentTypeId: string | null;
  signatureMenu: string | null;
  checkIn: string | null;
  checkOut: string | null;
}

export interface AdminTravelContentSearchParams {
  type?: AdminTravelContentFilter;
  keyword?: string;
  page?: number;
  size?: number;
}

export interface AdminTravelContentUpdateRequest {
  name?: string;
  address?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  signatureMenu?: string;
  checkIn?: string;
  checkOut?: string;
}

// ============================================================
// 관리자 여행지 관리 API
// ============================================================

export async function getAdminTravelContents(
  params: AdminTravelContentSearchParams = {}
) {
  const query = new URLSearchParams();

  query.set('type', params.type ?? 'all');
  query.set('keyword', params.keyword ?? '');
  query.set('page', String(params.page ?? 0));
  query.set('size', String(params.size ?? 20));

  return apiClient.get<AdminTravelContentPageResponse>(
    `/api/admin/travel-contents?${query.toString()}`
  );
}

export async function getAdminTravelContentDetail(
  type: AdminTravelContentType,
  id: number
) {
  return apiClient.get<AdminTravelContentDetail>(
    `/api/admin/travel-contents/${type}/${id}`
  );
}

export async function updateAdminTravelContent(
  type: AdminTravelContentType,
  id: number,
  data: AdminTravelContentUpdateRequest
) {
  return apiClient.patch<AdminTravelContentDetail>(
    `/api/admin/travel-contents/${type}/${id}`,
    data
  );
}

export async function deleteAdminTravelContent(
  type: AdminTravelContentType,
  id: number
) {
  return apiClient.delete<void>(
    `/api/admin/travel-contents/${type}/${id}`
  );
}

// ============================================================
// 사진 인증형 챌린지 공통 타입
// ============================================================

export interface ChallengeSubmission {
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
}

export interface ChallengeItem {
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
}

// ============================================================
// 관리자 챌린지 타입
// ============================================================

export interface AdminChallengeRegion {
  regionId: number;
  regionCode: string;
  regionName: string;
  displayOrder: number | null;
}

export interface AdminChallengeItem {
  itemId: number;
  itemCode: string;
  itemName: string;
  description: string | null;
  imageUrl: string | null;
  verificationGuide: string | null;
  displayOrder: number | null;
}

export interface AdminChallengeItemRequest {
  itemCode: string;
  itemName: string;
  description?: string | null;
  imageUrl?: string | null;
  verificationGuide?: string | null;
  displayOrder?: number | null;
}

export interface AdminChallenge {
  challengeId: number;
  title: string;
  description: string | null;
  challengeType: ChallengeType;
  targetCount: number;
  badgeImageUrl: string | null;
  coverImageUrl: string | null;
  mapTemplateId: number | null;
  active: boolean;
  regionCount: number;
  regions: AdminChallengeRegion[];
  itemCount: number;
  items: AdminChallengeItem[];
}

export interface AdminChallengeRegionRequest {
  regionCode: string;
  regionName: string;
  displayOrder?: number | null;
}

export interface AdminChallengeCreateRequest {
  title: string;
  description?: string | null;
  challengeType: ChallengeType;
  targetCount: number;
  badgeImageUrl?: string | null;
  coverImageUrl?: string | null;
  mapTemplateId?: number | null;
  regions?: AdminChallengeRegionRequest[];
  items?: AdminChallengeItemRequest[];
}

export interface AdminChallengeUpdateRequest {
  title: string;
  description?: string | null;
  challengeType: ChallengeType;
  targetCount: number;
  badgeImageUrl?: string | null;
  coverImageUrl?: string | null;
  mapTemplateId?: number | null;
}

export interface AdminChallengeActiveRequest {
  active: boolean;
}

// ============================================================
// 관리자 챌린지 관리 API
// ============================================================

export async function getAdminChallenges() {
  return apiClient.get<AdminChallenge[]>(
    '/api/admin/challenges'
  );
}

export async function getAdminChallengeDetail(
  challengeId: number
) {
  return apiClient.get<AdminChallenge>(
    `/api/admin/challenges/${challengeId}`
  );
}

export async function createAdminChallenge(
  data: AdminChallengeCreateRequest
) {
  return apiClient.post<AdminChallenge>(
    '/api/admin/challenges',
    data
  );
}

export async function updateAdminChallenge(
  challengeId: number,
  data: AdminChallengeUpdateRequest
) {
  return apiClient.put<AdminChallenge>(
    `/api/admin/challenges/${challengeId}`,
    data
  );
}

export async function updateAdminChallengeActive(
  challengeId: number,
  active: boolean
) {
  return apiClient.patch<AdminChallenge>(
    `/api/admin/challenges/${challengeId}/active`,
    { active }
  );
}

// ============================================================
// 관리자 챌린지 지역 API
// ============================================================

export async function addAdminChallengeRegion(
  challengeId: number,
  data: AdminChallengeRegionRequest
) {
  return apiClient.post<AdminChallenge>(
    `/api/admin/challenges/${challengeId}/regions`,
    data
  );
}

export async function updateAdminChallengeRegion(
  challengeId: number,
  regionId: number,
  data: AdminChallengeRegionRequest
) {
  return apiClient.put<AdminChallenge>(
    `/api/admin/challenges/${challengeId}/regions/${regionId}`,
    data
  );
}

export async function deleteAdminChallengeRegion(
  challengeId: number,
  regionId: number
) {
  return apiClient.delete<void>(
    `/api/admin/challenges/${challengeId}/regions/${regionId}`
  );
}

// ============================================================
// 관리자 목록형 챌린지 아이템 API
// ============================================================

export async function addAdminChallengeItem(
  challengeId: number,
  data: AdminChallengeItemRequest
) {
  return apiClient.post<AdminChallenge>(
    `/api/admin/challenges/${challengeId}/items`,
    data
  );
}

export async function updateAdminChallengeItem(
  challengeId: number,
  itemId: number,
  data: AdminChallengeItemRequest
) {
  return apiClient.put<AdminChallenge>(
    `/api/admin/challenges/${challengeId}/items/${itemId}`,
    data
  );
}

export async function deleteAdminChallengeItem(
  challengeId: number,
  itemId: number
) {
  return apiClient.delete<void>(
    `/api/admin/challenges/${challengeId}/items/${itemId}`
  );
}

// ============================================================
// 관리자 사진 인증 심사 API
// ============================================================

export async function getAdminChallengeSubmissions(
  status?: ChallengeSubmissionStatus
) {
  return apiClient.get<ChallengeSubmission[]>(
    '/api/admin/challenges/submissions',
    {
      params: status ? { status } : undefined,
    }
  );
}

export async function approveAdminChallengeSubmission(
  submissionId: number
) {
  return apiClient.patch<ChallengeSubmission>(
    `/api/admin/challenges/submissions/${submissionId}/approve`
  );
}

export async function rejectAdminChallengeSubmission(
  submissionId: number,
  reason: string
) {
  return apiClient.patch<ChallengeSubmission>(
    `/api/admin/challenges/submissions/${submissionId}/reject`,
    { reason }
  );
}

// ============================================================
// 일반 사용자 챌린지 타입
// ============================================================

export interface ChallengeRegion {
  regionId: number;
  regionCode: string;
  regionName: string;
  displayOrder: number | null;
  status: ChallengeRegionStatus;
  revealedAt: string | null;
}

export interface ChallengeSummary {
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
}

export interface ChallengeMapRegion {
  mapRegionId: number;
  regionCode: string;
  regionName: string;
  svgPath: string;
  illustrationImageUrl: string | null;
  fillColor: string | null;
  displayOrder: number | null;
}

export interface ChallengeMapTemplate {
  mapTemplateId: number;
  name: string;
  backgroundImageUrl: string | null;
  viewBox: string;
  regions: ChallengeMapRegion[];
}

export interface ChallengeDetail extends ChallengeSummary {
  items: ChallengeItem[];
  regions: ChallengeRegion[];
  mapTemplate: ChallengeMapTemplate | null;
}

export interface ChallengeRevealResponse {
  challengeId: number;
  regionId: number;
  regionCode: string;
  regionName: string;
  revealedAt: string;
  revealedCount: number;
  progressPercent: number;
  completed: boolean;
  completedAt: string | null;
}

// ============================================================
// 일반 사용자 챌린지 API
// ============================================================

export async function getChallenges() {
  return apiClient.get<ChallengeSummary[]>(
    '/api/challenges'
  );
}

export async function getChallengeDetail(
  challengeId: number
) {
  return apiClient.get<ChallengeDetail>(
    `/api/challenges/${challengeId}`
  );
}

export async function revealChallengeRegion(
  challengeId: number,
  regionId: number
) {
  return apiClient.post<ChallengeRevealResponse>(
    `/api/challenges/${challengeId}/regions/${regionId}/reveal`,
    {}
  );
}

export async function submitChallengePhoto(
  challengeId: number,
  itemId: number,
  imageUrl: string
) {
  return apiClient.post<ChallengeSubmission>(
    `/api/challenges/${challengeId}/items/${itemId}/submissions`,
    { imageUrl }
  );
}

export async function getMyChallengeSubmissions(
  challengeId: number
) {
  return apiClient.get<ChallengeSubmission[]>(
    `/api/challenges/${challengeId}/submissions/me`
  );
}

// ============================================================
// 관리자 회원 관리 타입
// ============================================================

export type AdminUserRole = 'USER' | 'ADMIN';

export type AdminUserRoleFilter = 'ALL' | AdminUserRole;

export interface AdminUserItem {
  userId: number;
  email: string;
  nickname: string;
  role: AdminUserRole;
  createdAt: string;
}

export interface AdminUserDetail {
  userId: number;
  email: string;
  nickname: string;
  profileImage: string | null;
  role: AdminUserRole;
  createdAt: string;
}

export interface AdminUserPageResponse {
  content: AdminUserItem[];
  totalElements: number;
  page: number;
  size: number;
  totalPages: number;
}

export interface AdminUserSearchParams {
  keyword?: string;
  role?: AdminUserRoleFilter;
  page?: number;
  size?: number;
}

export async function getAdminUsers(
  params: AdminUserSearchParams = {}
) {
  const query = new URLSearchParams();

  query.set('keyword', params.keyword ?? '');
  query.set('role', params.role ?? 'ALL');
  query.set('page', String(params.page ?? 0));
  query.set('size', String(params.size ?? 20));

  return apiClient.get<AdminUserPageResponse>(
    `/api/admin/users?${query.toString()}`
  );
}

export async function getAdminUserDetail(
  userId: number
) {
  return apiClient.get<AdminUserDetail>(
    `/api/admin/users/${userId}`
  );
}

// ============================================================
// 관리자 지도 템플릿 타입
// ============================================================

export interface AdminMapRegion {
  mapRegionId: number;
  regionCode: string;
  regionName: string;
  svgPath: string;
  illustrationImageUrl: string | null;
  fillColor: string | null;
  displayOrder: number | null;
}

export interface AdminMapTemplate {
  mapTemplateId: number;
  name: string;
  description: string | null;
  backgroundImageUrl: string | null;
  viewBox: string;
  regionCount: number;
  createdAt: string;
}

export interface AdminMapTemplateDetail
  extends AdminMapTemplate {
  regions: AdminMapRegion[];
}

export interface AdminMapTemplateRequest {
  name: string;
  description?: string | null;
  backgroundImageUrl?: string | null;
  viewBox?: string | null;
}

export interface AdminMapRegionRequest {
  regionCode: string;
  regionName: string;
  svgPath: string;
  illustrationImageUrl?: string | null;
  fillColor?: string | null;
  displayOrder?: number | null;
}

// ============================================================
// 관리자 지도 템플릿 API
// ============================================================

export async function getAdminMapTemplates() {
  return apiClient.get<AdminMapTemplate[]>(
    '/api/admin/map-templates'
  );
}

export async function getAdminMapTemplateDetail(
  templateId: number
) {
  return apiClient.get<AdminMapTemplateDetail>(
    `/api/admin/map-templates/${templateId}`
  );
}

export async function createAdminMapTemplate(
  data: AdminMapTemplateRequest
) {
  return apiClient.post<AdminMapTemplateDetail>(
    '/api/admin/map-templates',
    data
  );
}

export async function updateAdminMapTemplate(
  templateId: number,
  data: AdminMapTemplateRequest
) {
  return apiClient.put<AdminMapTemplateDetail>(
    `/api/admin/map-templates/${templateId}`,
    data
  );
}

// ============================================================
// 관리자 지도 영역 API
// ============================================================

export async function addAdminMapRegion(
  templateId: number,
  data: AdminMapRegionRequest
) {
  return apiClient.post<AdminMapTemplateDetail>(
    `/api/admin/map-templates/${templateId}/regions`,
    data
  );
}

export async function updateAdminMapRegion(
  templateId: number,
  regionId: number,
  data: AdminMapRegionRequest
) {
  return apiClient.put<AdminMapTemplateDetail>(
    `/api/admin/map-templates/${templateId}/regions/${regionId}`,
    data
  );
}

export async function deleteAdminMapRegion(
  templateId: number,
  regionId: number
) {
  return apiClient.delete<void>(
    `/api/admin/map-templates/${templateId}/regions/${regionId}`
  );
}

// ============================================================
// 관리자 식당 카테고리 자동 재분류
// ============================================================

export interface AdminRestaurantReclassifyResponse {
  message: string;
  totalCount: number;
  updatedCount: number;
  unchangedCount: number;
  categoryCounts: Record<string, number>;
}

/**
 * DB에 등록된 모든 식당의 카테고리를 자동 재분류합니다.
 *
 * POST /api/admin/travel-contents/restaurants/reclassify
 */
export async function reclassifyAdminRestaurants() {
  return apiClient.post<AdminRestaurantReclassifyResponse>(
    '/api/admin/travel-contents/restaurants/reclassify',
    {}
  );
}