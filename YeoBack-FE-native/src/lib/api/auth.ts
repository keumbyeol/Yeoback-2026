import { apiClient } from '@/lib/api/client';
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

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  nickname: string;
  email: string;
  profileImage: string;
};

export async function signup(payload: SignupPayload) {
  const { data } = await apiClient.post<SignupResponse>('/api/auth/signup', payload);
  return data;
}

export async function login(payload: LoginPayload) {
  const { data } = await apiClient.post<LoginResponse>('/api/auth/login', payload);
  await tokenStorage.set(data.accessToken);
  return data;
}

export async function logout() {
  await apiClient.post('/api/auth/logout');
}