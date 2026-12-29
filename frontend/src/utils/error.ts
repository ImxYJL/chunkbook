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

/** 목록 안의 값이 틀리면 "tags[2]"처럼 몇 번째인지까지 온다. 칸은 하나라서 번호를 떼고 찾는다. */
export const getFieldErrorMessage = (error: unknown, field: string) =>
  getErrorRes(error)?.fieldErrors.find(
    (fieldError) => fieldError.field.replace(/\[\d+\]$/, '') === field,
  )?.message;

/** 여러 개를 한 번에 보냈을 때 몇 번째가 왜 틀렸는지. "expressions[3].meaningKo"처럼 온다. */
export const getItemErrors = (error: unknown, list: string) =>
  (getErrorRes(error)?.fieldErrors ?? [])
    .filter(({ field }) => field.startsWith(`${list}[`))
    .map(({ field, message }) => ({
      index: parseInt(field.slice(list.length + 1)),
      message,
    }));

export const hasFieldErrors = (error: unknown) =>
  !!getErrorRes(error)?.fieldErrors.length;
