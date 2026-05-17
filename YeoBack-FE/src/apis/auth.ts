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
  nickname: string;
  email: string;
}

export interface MyInfoResponse {
  loginId: string;
  username: string;
  nickname: string;
  email: string;
}

export const postSignup = (data: SignupRequest) =>
  axiosInstance.post('/auth/signup', data);

export const postLogin = (data: LoginRequest) =>
  axiosInstance.post<AuthTokenResponse>('/auth/login', data);

export const getMyInfo = () =>
  axiosInstance.get<MyInfoResponse>('/users/me');

export const postLogout = () =>
  axiosInstance.post('/auth/logout');
