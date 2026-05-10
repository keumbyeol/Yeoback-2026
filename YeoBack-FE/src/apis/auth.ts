import axiosInstance from './axiosInstance';

export interface SignupRequest {
  username: string;
  nickname: string;
  email: string;
  password: string;
}

export interface SigninRequest {
  username: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface MyInfoResponse {
  id: number;
  username: string;
  nickname: string;
  email: string;
}

export const postSignup = (data: SignupRequest) =>
  axiosInstance.post('/v1/auth/signup', data);

export const postSignin = (data: SigninRequest) =>
  axiosInstance.post<AuthTokenResponse>('/v1/auth/signin', data);

export const getMyInfo = () =>
  axiosInstance.get<MyInfoResponse>('/v1/users/me');

export const postLogout = () =>
  axiosInstance.post('/v1/auth/signout');
