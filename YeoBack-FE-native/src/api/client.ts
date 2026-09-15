import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

import { tokenStorage } from '@/lib/auth/tokenStorage';


const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL;


export const apiClient =
  axios.create({
    baseURL:
      API_BASE_URL,

    headers: {
      'Content-Type':
        'application/json',
    },
  });


// =============================================================================
// Refresh 전용 axios
//
// apiClient를 사용하면 response interceptor가 다시 실행될 수 있으므로
// 재발급 요청은 별도 axios instance를 사용한다.
// =============================================================================

const refreshClient =
  axios.create({
    baseURL:
      API_BASE_URL,

    headers: {
      'Content-Type':
        'application/json',
    },
  });


type ReissueResponse = {
  accessToken: string;
};


type RetryableRequestConfig =
  InternalAxiosRequestConfig & {
    _retry?: boolean;
  };


// =============================================================================
// 동시에 여러 요청에서 401이 발생해도
// refresh 요청은 한 번만 실행
// =============================================================================

let refreshPromise:
  Promise<string> | null =
    null;


async function refreshAccessToken():
  Promise<string> {

  if (
    refreshPromise
  ) {

    return refreshPromise;
  }


  refreshPromise =
    (
      async () => {

        const refreshToken =
          await tokenStorage
            .getRefreshToken();


        if (
          !refreshToken
        ) {

          throw new Error(
            'Refresh Token이 없습니다.',
          );
        }


        const {
          data,
        } =
          await refreshClient.post<ReissueResponse>(
            '/api/auth/reissue',
            null,
            {
              headers: {
                'Refresh-Token':
                  `Bearer ${refreshToken}`,
              },
            },
          );


        if (
          !data.accessToken
        ) {

          throw new Error(
            '새 Access Token을 받지 못했습니다.',
          );
        }


        await tokenStorage.set(
          data.accessToken,
        );


        return data.accessToken;
      }
    )();


  try {

    return await refreshPromise;

  } finally {

    refreshPromise =
      null;
  }
}


// =============================================================================
// Request Interceptor
// =============================================================================

apiClient.interceptors.request.use(
  async (
    config,
  ) => {

    const token =
      await tokenStorage.get();


    if (
      token
    ) {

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

  (
    response,
  ) => {

    return response;
  },


  async (
    error:
      AxiosError,
  ) => {

    const status =
      error.response?.status;


    const originalRequest =
      error.config as
        RetryableRequestConfig | undefined;


    // 401이 아니거나
    // 재시도할 원래 요청이 없다면 그대로 실패
    if (
      status !== 401 ||
      !originalRequest
    ) {

      return Promise.reject(
        error,
      );
    }


    // 이미 한 번 refresh 후 재시도한 요청이
    // 또 401이면 무한 반복 방지
    if (
      originalRequest._retry
    ) {

      await tokenStorage.clear();


      return Promise.reject(
        error,
      );
    }


    // 로그인 / 회원가입 / reissue 요청은
    // refresh 대상에서 제외
    const requestUrl =
      originalRequest.url ?? '';


    if (
      requestUrl.includes(
        '/api/auth/login',
      ) ||
      requestUrl.includes(
        '/api/auth/signup',
      ) ||
      requestUrl.includes(
        '/api/auth/reissue',
      )
    ) {

      return Promise.reject(
        error,
      );
    }


    originalRequest._retry =
      true;


    try {

      const newAccessToken =
        await refreshAccessToken();


      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;


      // 기존에 실패했던 API를
      // 새 Access Token으로 다시 실행
      return apiClient(
        originalRequest,
      );

    } catch (
      refreshError
    ) {

      // Refresh Token까지 만료/불일치한 경우에만
      // 실제 로그인 정보를 제거
      await tokenStorage.clear();


      return Promise.reject(
        refreshError,
      );
    }
  },
);