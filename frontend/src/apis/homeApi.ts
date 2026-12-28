import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type { Home } from '@/types/home';

export const getHomeApi = async (): Promise<Home> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.home);
  return data;
};
