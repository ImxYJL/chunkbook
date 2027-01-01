import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type {
  Expression,
  ExpressionItem,
  ExpressionType,
  PhrasalKind,
} from '@/types/expression';

/** 단어장에서 거르는 조건. 넣지 않은 조건은 거르지 않는다. */
export type ExpressionFilter = {
  scriptId?: number;
  /** 연결된 지문이 하나도 없는 표현만. scriptId와 같이 쓸 수 없다. */
  withoutScript?: boolean;
  types?: ExpressionType;
  /** 중요도가 이 값 이상인 것만 */
  minImportance?: number;
  /** 한 쪽의 개수. 넣지 않으면 서버가 허락하는 최대로 부른다. */
  limit?: number;
};

export type GetExpressionsRes = {
  items: ExpressionItem[];
  nextCursor: string | null;
};

/** 저장과 수정에 같이 쓰는 칸. 비워 둔 칸은 빈 문자열로 보내도 서버가 null로 바꿔 저장한다. */
export type ExpressionFields = {
  type: ExpressionType;
  phrasalKind: PhrasalKind | null;
  textEn: string;
  meaningKo: string;
  importance: number;
  sourceEn: string;
  sourceKo: string;
  /** 새로 더한 예문은 id가 null이다. */
  examples: { id: number | null; en: string; ko: string }[];
};

export type CreateExpressionReq = ExpressionFields & { scriptId: number | null };

/** merged가 true면 이미 있던 표현에 합쳤다는 뜻이다. */
export type CreateExpressionRes = { merged: boolean; expression: Expression };

export type UpdateExpressionReq = ExpressionFields & { checkCount: number };

const MAX_LIMIT = 100;

export const getExpressionsApi = async (
  filter: ExpressionFilter,
  cursor: string | null,
): Promise<GetExpressionsRes> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.expression.list, {
    params: { limit: MAX_LIMIT, ...filter, cursor },
  });
  return data;
};

export const getExpressionApi = async (id: number): Promise<Expression> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.expression.detail(id));
  return data;
};

export const createExpressionApi = async (
  req: CreateExpressionReq,
): Promise<CreateExpressionRes> => {
  const { data } = await axiosInstance.post(API_ENDPOINT.expression.list, req);
  return data;
};

/** 하나라도 저장할 수 없으면 모두 저장하지 않는다. 결과는 보낸 순서대로 온다. */
export const bulkCreateExpressionsApi = async (
  expressions: CreateExpressionReq[],
): Promise<{ items: CreateExpressionRes[] }> => {
  const { data } = await axiosInstance.post(API_ENDPOINT.expression.bulk, {
    expressions,
  });
  return data;
};

export const updateExpressionApi = async (
  id: number,
  req: UpdateExpressionReq,
): Promise<Expression> => {
  const { data } = await axiosInstance.put(API_ENDPOINT.expression.detail(id), req);
  return data;
};

export const deleteExpressionApi = async (id: number) => {
  await axiosInstance.delete(API_ENDPOINT.expression.detail(id));
};

export const checkExpressionsApi = async (expressionIds: number[]) => {
  await axiosInstance.post(API_ENDPOINT.expression.checks, { expressionIds });
};
