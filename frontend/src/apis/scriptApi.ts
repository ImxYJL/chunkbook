import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type { Script, ScriptItem } from '@/types/script';

/** 지문 목록에서 거르는 조건. */
export type ScriptFilter = {
  tagId?: number;
};

export type GetScriptsRes = {
  items: ScriptItem[];
  nextCursor: string | null;
};

/** 비워 둔 칸은 빈 문자열로 보내도 서버가 null로 바꿔 저장한다. */
export type SaveScriptReq = {
  title: string;
  emoji: string;
  /** 태그 이름. 빈 이름과 앞뒤 공백은 서버가 지운다. */
  tags: string[];
  bodyMd: string;
  translationKo: string;
};

export const getScriptsApi = async (
  filter: ScriptFilter,
  cursor: string | null,
): Promise<GetScriptsRes> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.script.list, {
    params: { ...filter, cursor },
  });
  return data;
};

export const getScriptApi = async (id: number): Promise<Script> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.script.detail(id));
  return data;
};

export const createScriptApi = async (req: SaveScriptReq): Promise<Script> => {
  const { data } = await axiosInstance.post(API_ENDPOINT.script.list, req);
  return data;
};

export const updateScriptApi = async (
  id: number,
  req: SaveScriptReq,
): Promise<Script> => {
  const { data } = await axiosInstance.put(API_ENDPOINT.script.detail(id), req);
  return data;
};

export const deleteScriptApi = async (id: number) => {
  await axiosInstance.delete(API_ENDPOINT.script.detail(id));
};
