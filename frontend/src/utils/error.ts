import axios from 'axios';
import type { ErrorRes } from '@/types/error';

const DEFAULT_ERROR_MESSAGE = '문제가 생겼어요. 잠시 뒤에 다시 해 주세요.';

/** 서버가 꺼져 있거나 인터넷이 끊기면 응답이 없거나 모양이 다르다. 그때는 undefined. */
const getErrorRes = (error: unknown): ErrorRes | undefined => {
  if (!axios.isAxiosError<ErrorRes>(error)) return undefined;

  const errorRes = error.response?.data;
  return errorRes?.code ? errorRes : undefined;
};

export const getErrorCode = (error: unknown) => getErrorRes(error)?.code;

export const getErrorMessage = (error: unknown) =>
  getErrorRes(error)?.message ?? DEFAULT_ERROR_MESSAGE;

export const getFieldErrorMessage = (error: unknown, field: string) =>
  getErrorRes(error)?.fieldErrors.find((fieldError) => fieldError.field === field)
    ?.message;

export const hasFieldErrors = (error: unknown) =>
  !!getErrorRes(error)?.fieldErrors.length;
