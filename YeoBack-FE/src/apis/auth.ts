import axiosInstance from './axiosInstance';

export interface SignupRequest {
  loginId: string;   
  password: string;  
  nickname: string;  
  email: string;
}

export interface LoginRequest {
  loginId: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface MyInfoResponse {
  loginId: number;
  username: string;
  nickname: string;
  email: string;
}

export const postSignup = (data: SignupRequest) =>
  axiosInstance.post('/api/auth/signup', data);

export const postLogin = (data: LoginRequest) =>
  axiosInstance.post<AuthTokenResponse>('/api/auth/login', data);

export const getMyInfo = () =>
  axiosInstance.get<MyInfoResponse>('/v1/users/me');

export const postLogout = () =>
  axiosInstance.post('/api/auth/logout');
