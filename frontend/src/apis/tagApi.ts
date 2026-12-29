import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type { Tag } from '@/types/tag';

export type GetTagsRes = { items: Tag[] };

export const getTagsApi = async (): Promise<GetTagsRes> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.tag);
  return data;
};
