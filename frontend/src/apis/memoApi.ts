import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type { Memo } from '@/types/memo';

export type CreateMemoReq = Omit<Memo, 'id'> & { scriptId: number };

export type UpdateMemoReq = Pick<Memo, 'contentMd'>;

export const createMemoApi = async (req: CreateMemoReq): Promise<Memo> => {
  const { data } = await axiosInstance.post(API_ENDPOINT.memo.list, req);
  return data;
};

export const updateMemoApi = async (
  id: number,
  req: UpdateMemoReq,
): Promise<Memo> => {
  const { data } = await axiosInstance.put(API_ENDPOINT.memo.detail(id), req);
  return data;
};

export const deleteMemoApi = async (id: number) => {
  await axiosInstance.delete(API_ENDPOINT.memo.detail(id));
};
