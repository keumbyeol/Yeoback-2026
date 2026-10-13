
import { Platform } from 'react-native';

import { apiClient } from '@/api/client';
import { tokenStorage } from '@/lib/auth/tokenStorage';


type SignupPayload = {
  email: string;
  password: string;
  nickname: string;
};


type SignupResponse = {
  message: string;
  email: string;
};


type LoginPayload = {
  email: string;
  password: string;
};


export type UserRole = 'USER' | 'ADMIN';


export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  nickname: string;
  email: string;
  profileImage: string | null;
  role: UserRole;
};


export type MyPageResponse = {
  email: string;
  nickname: string;
  profileImage: string | null;
  role: UserRole;
};


export type UpdateProfilePayload = {
  nickname?: string;
  profileImage?: string;
};


export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};


export type UploadProfileImageResponse = {
  imageUrl: string;
};


export type UploadProfileImageFile = {
  uri: string;
  name: string;
  type: string;
};


// =============================================================================
// 회원가입
// =============================================================================

export async function signup(
  payload: SignupPayload,
) {

  const { data } =
    await apiClient.post<SignupResponse>(
      '/api/auth/signup',
      payload,
    );


  return data;
}


// =============================================================================
// 로그인
// =============================================================================

export async function login(
  payload: LoginPayload,
) {

  const { data } =
    await apiClient.post<LoginResponse>(
      '/api/auth/login',
      payload,
    );


  // Access Token + Refresh Token 둘 다 저장
  await tokenStorage.setTokens(
    data.accessToken,
    data.refreshToken,
  );


  return data;
}


// =============================================================================
// 로그아웃
// =============================================================================

export async function logout() {

  await apiClient.post(
    '/api/auth/logout',
  );
}


// =============================================================================
// 내 정보 조회
// =============================================================================

export async function getMyPage() {

  const { data } =
    await apiClient.get<MyPageResponse>(
      '/api/auth/me',
    );


  return data;
}


// =============================================================================
// 닉네임 / 프로필 이미지 수정
// =============================================================================

export async function updateMyProfile(
  payload: UpdateProfilePayload,
) {

  const { data } =
    await apiClient.put<MyPageResponse>(
      '/api/auth/me',
      payload,
    );


  return data;
}


// =============================================================================
// 비밀번호 변경
// =============================================================================

export async function changeMyPassword(
  payload: ChangePasswordPayload,
) {

  const { data } =
    await apiClient.put<string>(
      '/api/auth/me/password',
      payload,
    );


  return data;
}


// =============================================================================
// 회원 탈퇴
// =============================================================================

export async function withdraw(
  password: string,
) {

  const { data } =
    await apiClient.delete<string>(
      '/api/auth/me',
      {
        data: {
          password,
        },
      },
    );


  return data;
}


// =============================================================================
// 프로필 이미지 업로드 - Web
// =============================================================================

export async function uploadProfileImageFile(
  file: File,
) {

  const formData =
    new FormData();


  formData.append(
    'file',
    file,
  );


  const { data } =
    await apiClient.post<UploadProfileImageResponse>(
      '/api/uploads/profile-images',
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


// =============================================================================
// 프로필 이미지 업로드 - Native
// =============================================================================

export async function uploadProfileImage(
  file: UploadProfileImageFile,
) {

  const formData =
    new FormData();


  formData.append(
    'file',
    {
      uri:
        file.uri,

      name:
        file.name,

      type:
        file.type,
    } as any,
  );


  const { data } =
    await apiClient.post<UploadProfileImageResponse>(
      '/api/uploads/profile-images',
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
