
import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { Platform } from 'react-native';

import { tokenStorage } from '@/lib/auth/tokenStorage';

// =============================================================================
// API BASE URL
// =============================================================================

// 웹: EXPO_PUBLIC_API_BASE_URL (localhost)
// 모바일: EXPO_PUBLIC_API_BASE_URL_NATIVE (PC IP), 없으면 기본값 사용

const ENV_API_BASE_URL =
  Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_API_BASE_URL
    : process.env.EXPO_PUBLIC_API_BASE_URL_NATIVE ??
      process.env.EXPO_PUBLIC_API_BASE_URL;

function isPrivateNetworkHost(hostname: string): boolean {
  return (
    /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
    /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(
      hostname,
    )
  );
}

function resolveApiBaseUrl(): string {
  if (!ENV_API_BASE_URL) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL이 설정되지 않았습니다.',
    );
  }

  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined'
  ) {
    return ENV_API_BASE_URL;
  }

  const hostname = window.location.hostname;

  if (!isPrivateNetworkHost(hostname)) {
    return ENV_API_BASE_URL;
  }

  try {
    const apiUrl = new URL(ENV_API_BASE_URL);

    if (
      apiUrl.hostname === 'localhost' ||
      apiUrl.hostname === '127.0.0.1'
    ) {
      apiUrl.hostname = hostname;

      return apiUrl.toString().replace(/\/$/, '');
    }
  } catch {
    return ENV_API_BASE_URL;
  }

  return ENV_API_BASE_URL;
}

const API_BASE_URL = resolveApiBaseUrl();

const API_TIMEOUT = 10000;

// =============================================================================
// Axios Instances
// =============================================================================

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// =============================================================================
// Types
// =============================================================================

type ReissueResponse = {
  accessToken: string;
};

type RetryableRequestConfig =
  InternalAxiosRequestConfig & {
    _retry?: boolean;
  };

// =============================================================================
// API Error Logging
// =============================================================================

// API 요청 실패는 각 화면의 catch에서 처리합니다.
//
// 400, 401, 403, 404, 500 및 네트워크 오류 등은
// Axios가 정상적으로 전달하는 오류이므로,
// 여기에서 console.error를 호출하지 않습니다.
//
// 이 변경은 Expo 개발 오류 오버레이의 불필요한 표시를
// 줄이기 위한 것이며 실제 API 오류를 숨기거나
// 성공으로 처리하지는 않습니다.
//
// 필요한 경우 브라우저 개발자 도구의 Network 탭에서
// 요청 상태와 서버 응답을 확인할 수 있습니다.

function logApiError(_error: AxiosError): void {
  // 의도적으로 콘솔에 출력하지 않습니다.
}

// =============================================================================
// Refresh Token
// =============================================================================

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken =
      await tokenStorage.getRefreshToken();

    if (!refreshToken) {
      throw new Error('Refresh Token이 없습니다.');
    }

    const { data } =
      await refreshClient.post<ReissueResponse>(
        '/api/auth/reissue',
        null,
        {
          headers: {
            'Refresh-Token': `Bearer ${refreshToken}`,
          },
        },
      );

    if (!data.accessToken) {
      throw new Error(
        '새 Access Token을 받지 못했습니다.',
      );
    }

    await tokenStorage.set(data.accessToken);

    return data.accessToken;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

// =============================================================================
// Request Interceptor
// =============================================================================

apiClient.interceptors.request.use(
  async (config) => {
    const token = await tokenStorage.get();

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
);

// =============================================================================
// Response Interceptor
// =============================================================================

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error: AxiosError) => {
    // 예상 가능한 API 실패를 console.error로 출력하지 않음
    logApiError(error);

    const status = error.response?.status;

    const originalRequest =
      error.config as
        | RetryableRequestConfig
        | undefined;

    // 401이 아니면 기존대로 호출한 화면에 오류 전달
    if (
      status !== 401 ||
      !originalRequest
    ) {
      return Promise.reject(error);
    }

    // 이미 재시도한 요청이 다시 401이면 종료
    if (originalRequest._retry) {
      await tokenStorage.clear();

      return Promise.reject(error);
    }

    const requestUrl =
      originalRequest.url ?? '';

    // 인증 관련 API는 재발급 대상에서 제외
    if (
      requestUrl.includes('/api/auth/login') ||
      requestUrl.includes('/api/auth/signup') ||
      requestUrl.includes('/api/auth/reissue')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken =
        await refreshAccessToken();

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return apiClient(originalRequest);
    } catch (refreshError) {
      await tokenStorage.clear();

      return Promise.reject(refreshError);
    }
  },
);
