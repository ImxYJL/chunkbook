import { API_ENDPOINT } from '@/constants/paths';
import { axiosInstance } from '@/lib/axios';
import type { ExpressionType } from '@/types/expression';
import type { CardPool, ReviewCard, ReviewResult } from '@/types/review';

/** 카드로 볼 표현을 고르는 조건. */
export type ReviewCardFilter = {
  pool: CardPool;
  types: ExpressionType[];
  /** pool이 SCRIPT일 때만 쓴다. */
  scriptIds: number[];
};

export type GetReviewCountsRes = { today: number; all: number; marked: number };

export type GetReviewCardsRes = { items: ReviewCard[] };

export type CreateReviewReq = { expressionId: number; result: ReviewResult };

export const getReviewCountsApi = async (
  types: ExpressionType[],
): Promise<GetReviewCountsRes> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.review.counts, {
    params: { types: types.join(',') },
  });
  return data;
};

export const getReviewCardsApi = async ({
  pool,
  types,
  scriptIds,
}: ReviewCardFilter): Promise<GetReviewCardsRes> => {
  const { data } = await axiosInstance.get(API_ENDPOINT.review.cards, {
    params: { pool, types: types.join(','), scriptIds: scriptIds.join(',') },
  });
  return data;
};

export const createReviewApi = async (req: CreateReviewReq) => {
  await axiosInstance.post(API_ENDPOINT.review.list, req);
};
