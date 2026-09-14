import axios from 'axios';

import { tokenStorage } from '@/lib/auth/tokenStorage';

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// 요청 보낼 때마다 저장된 토큰을 자동으로 헤더에 붙여줌
apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 (인증 만료/실패) 응답 오면 저장된 토큰 자동 삭제
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await tokenStorage.clear();
    }
    return Promise.reject(error);
  }
);