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
    /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname)
  );
}

function resolveApiBaseUrl(): string {
  if (!ENV_API_BASE_URL) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL이 설정되지 않았습니다.'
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

if (__DEV__) {
  console.log('[API] Base URL:', API_BASE_URL);
}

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
    _startedAt?: number;
  };

// =============================================================================
// Debug Helpers
// =============================================================================

function getElapsedTime(
  config?: RetryableRequestConfig
): number | null {
  if (!config?._startedAt) {
    return null;
  }

  return Date.now() - config._startedAt;
}

// =============================================================================
// API 오류 로그
// =============================================================================

function logApiError(error: AxiosError) {
  if (!__DEV__) {
    return;
  }

  const config = error.config as
    | RetryableRequestConfig
    | undefined;

  const responseData = error.response?.data;

  console.error('[API ERROR]', {
    method: config?.method?.toUpperCase(),
    url: config?.url,
    baseURL: config?.baseURL,

    // HTTP 상태 코드
    status: error.response?.status ?? null,

    // Axios 오류 코드
    code: error.code ?? null,

    // Axios 기본 오류 메시지
    message: error.message,

    // 백엔드에서 반환한 실제 오류 응답
    responseData: responseData ?? null,

    // 요청 처리 시간
    elapsedMs: getElapsedTime(config),
  });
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
        }
      );

    if (!data.accessToken) {
      throw new Error(
        '새 Access Token을 받지 못했습니다.'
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
    const requestConfig =
      config as RetryableRequestConfig;

    requestConfig._startedAt = Date.now();

    const token = await tokenStorage.get();

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    if (__DEV__) {
      console.log('[API REQUEST]', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
      });
    }

    return config;
  }
);

// =============================================================================
// Response Interceptor
// =============================================================================

apiClient.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      const config =
        response.config as RetryableRequestConfig;

      console.log('[API SUCCESS]', {
        method: config.method?.toUpperCase(),
        url: config.url,
        status: response.status,
        elapsedMs: getElapsedTime(config),
      });
    }

    return response;
  },

  async (error: AxiosError) => {
    logApiError(error);

    const status = error.response?.status;

    const originalRequest =
      error.config as
        | RetryableRequestConfig
        | undefined;

    // 401이 아니면 원래 오류 전달
    if (
      status !== 401 ||
      !originalRequest
    ) {
      return Promise.reject(error);
    }

    // 재시도한 요청이 다시 401이면 종료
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
  }
);