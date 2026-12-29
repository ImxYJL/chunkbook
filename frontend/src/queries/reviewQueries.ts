import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createReviewApi,
  getReviewCardsApi,
  getReviewCountsApi,
  type ReviewCardFilter,
} from '@/apis/reviewApi';
import type { ExpressionType } from '@/types/expression';
import { EXPRESSION_QUERY_KEY, REVIEW_QUERY_KEY } from './queryKeys';

/** 카드 고르기 화면에 나오는 장수. */
export const useReviewCounts = (types: ExpressionType[]) =>
  useQuery({
    queryKey: REVIEW_QUERY_KEY.count(types),
    queryFn: () => getReviewCountsApi(types),
    placeholderData: keepPreviousData, // 종류를 바꾸는 동안 화면이 비지 않게
  });

/**
 * 플래시카드로 볼 카드. 부를 때마다 서버가 새로 섞어 주므로 시작할 때 한 번만 받는다.
 * 넘기는 도중에 다시 받으면 순서가 바뀌어서 본 카드가 또 나온다.
 */
export const useReviewCards = (filter: ReviewCardFilter) =>
  useQuery({
    queryKey: REVIEW_QUERY_KEY.cards(filter),
    queryFn: () => getReviewCardsApi(filter),
    select: ({ items }) => items,
    gcTime: 0, // 화면을 나가면 바로 버린다. 다시 시작하면 새로 섞은 카드를 받는다
    staleTime: 'static', // 넘기는 동안에는 무효화해도 다시 받지 않는다
  });

/** 넘긴 카드 한 장을 채점한다. 표현의 레벨과 별, 복습할 장수가 바뀐다. */
export const useCreateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createReviewApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.all });
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEY.counts });
    },
  });
};
