import {
  keepPreviousData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  bulkCreateExpressionsApi,
  checkExpressionsApi,
  createExpressionApi,
  deleteExpressionApi,
  type ExpressionFilter,
  getExpressionApi,
  getExpressionsApi,
  updateExpressionApi,
  type UpdateExpressionReq,
} from '@/apis/expressionApi';
import {
  EXPRESSION_QUERY_KEY,
  HOME_QUERY_KEY,
  REVIEW_QUERY_KEY,
  SCRIPT_QUERY_KEY,
} from './queryKeys';

/**
 * 단어장과 지문, 카드 장수, 홈을 다시 받는다.
 * 표현이 바뀌면 지문 본문의 표시와 지문 목록의 표현 개수도 바뀐다.
 * 돌려준 promise를 기다리면, 새 데이터를 받은 뒤에 폼이 닫힌다.
 */
const refreshLists = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.lists }),
    queryClient.invalidateQueries({ queryKey: SCRIPT_QUERY_KEY.all }),
    queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEY.counts }),
    queryClient.invalidateQueries({ queryKey: HOME_QUERY_KEY.all }),
  ]);

export const useExpressions = (filter: ExpressionFilter) =>
  useInfiniteQuery({
    queryKey: EXPRESSION_QUERY_KEY.list(filter),
    queryFn: ({ pageParam }) => getExpressionsApi(filter, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
    // 종류를 바꾸면 새 목록이 올 때까지 앞의 목록을 보여 준다. 화면이 깜박이지 않는다.
    placeholderData: keepPreviousData,
  });

export const useExpression = (id: number) =>
  useQuery({
    queryKey: EXPRESSION_QUERY_KEY.detail(id),
    queryFn: () => getExpressionApi(id),
  });

export const useCreateExpression = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExpressionApi,
    onSuccess: ({ expression }) => {
      // 이미 있던 표현에 합쳐졌을 수도 있다
      queryClient.setQueryData(
        EXPRESSION_QUERY_KEY.detail(expression.id),
        expression,
      );
      return refreshLists(queryClient);
    },
    meta: { showsOwnError: true },
  });
};

/** 여러 개를 한 번에 저장한다. */
export const useBulkCreateExpressions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulkCreateExpressionsApi,
    onSuccess: () => {
      // 이미 있던 표현에 합쳐졌으면 그 표현의 상세도 바뀐다
      queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.all });
      return refreshLists(queryClient);
    },
    meta: { showsOwnError: true },
  });
};

export const useUpdateExpression = (id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (req: UpdateExpressionReq) => updateExpressionApi(id, req),
    onSuccess: (expression) => {
      queryClient.setQueryData(EXPRESSION_QUERY_KEY.detail(id), expression);
      return refreshLists(queryClient);
    },
    meta: { showsOwnError: true },
  });
};

export const useDeleteExpression = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExpressionApi,
    onSuccess: () => refreshLists(queryClient),
  });
};

/** 고른 표현에 별을 하나씩 붙인다. */
export const useCheckExpressions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: checkExpressionsApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEY.counts });
      return queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.all });
    },
  });
};
