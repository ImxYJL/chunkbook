import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type { Me } from '@/types/auth';
import { getErrorCode } from '@/utils/error';

export type SignupReq = {
  name: string;
  email: string;
  password: string;
};

export type LoginReq = {
  email: string;
  password: string;
};

export const signupApi = async (req: SignupReq): Promise<Me> => {
  const { data } = await axiosInstance.post(API_ENDPOINT.auth.signup, req);
  return data;
};

export const loginApi = async (req: LoginReq): Promise<Me> => {
  const { data } = await axiosInstance.post(API_ENDPOINT.auth.login, req);
  return data;
};

export const logoutApi = async () => {
  await axiosInstance.post(API_ENDPOINT.auth.logout);
};

/** 로그인하지 않았으면 null. 이때 오는 401은 실패가 아니라 "로그인 안 함"이라는 답이다. */
export const getMeApi = async (): Promise<Me | null> => {
  try {
    const { data } = await axiosInstance.get(API_ENDPOINT.auth.me);
    return data;
  } catch (error) {
    if (getErrorCode(error) === 'UNAUTHENTICATED') return null;
    throw error;
  }
};
