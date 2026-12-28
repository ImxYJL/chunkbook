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

/** 다시 하면 될 수도 있는 에러인지. 서버가 4xx로 답한 것은 다시 해도 답이 같다. */
export const isTemporaryError = (error: unknown) =>
  !axios.isAxiosError(error) || !error.response || error.response.status >= 500;

export const getErrorMessage = (error: unknown) =>
  getErrorRes(error)?.message ?? DEFAULT_ERROR_MESSAGE;

export const getFieldErrorMessage = (error: unknown, field: string) =>
  getErrorRes(error)?.fieldErrors.find((fieldError) => fieldError.field === field)
    ?.message;

export const hasFieldErrors = (error: unknown) =>
  !!getErrorRes(error)?.fieldErrors.length;
