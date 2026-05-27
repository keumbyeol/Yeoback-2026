import axios from 'axios';
import { LOCAL_STORAGE_KEY } from '../constants/key';

const axiosInstance = axios.create({
  baseURL: '/api',
  withCredentials:true,
});

//요청 인터셉터
axiosInstance.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem(LOCAL_STORAGE_KEY.accessToken);
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

//응답 인터셉터
axiosInstance.interceptors.response.use(
  (response)=>response,
  async (error) =>{
    const originalRequest = error.config;

    if((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry){
      originalRequest._retry = true;//무한 루프 방지

      const refreshToken = localStorage.getItem(LOCAL_STORAGE_KEY.refreshToken);

      if (!refreshToken) {
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try{
        const response = await axios.post(
          '/api/auth/reissue',
          {},
          {
            headers: {
              'Refresh-Token': refreshToken,
            },
          }
        );

        const newAccessToken = response.data.accessToken;

        localStorage.setItem(LOCAL_STORAGE_KEY.accessToken, newAccessToken);

        originalRequest.headers.Authorization=`Bearer ${newAccessToken}`;

        return axiosInstance(originalRequest);
      }catch(reissueError){
        console.error('인증 세션이 만료되었습니다. 다시 로그인해주세요.');
        localStorage.removeItem(LOCAL_STORAGE_KEY.accessToken);
        window.location.href='/login';
        return Promise.reject(reissueError);
      }
    }

    return Promise.reject(error);
  }
)

export default axiosInstance;
