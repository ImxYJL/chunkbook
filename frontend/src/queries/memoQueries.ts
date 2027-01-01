import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { createMemoApi, deleteMemoApi, updateMemoApi } from '@/apis/memoApi';
import type { MemoDraft } from '@/types/memo';
import { SCRIPT_QUERY_KEY } from './queryKeys';

/**
 * 메모는 지문에 담겨 오므로 지문을 다시 받는다.
 * 돌려준 promise를 기다리면, 새 데이터를 받은 뒤에 폼이 닫힌다.
 */
const refreshScript = (queryClient: QueryClient, scriptId: number) =>
  queryClient.invalidateQueries({ queryKey: SCRIPT_QUERY_KEY.detail(scriptId) });

/** id가 있으면 그 메모를 고치고, 없으면 새로 단다. */
export const useSaveMemo = (scriptId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, sentenceEn, contentMd }: MemoDraft) =>
      id === null
        ? createMemoApi({ scriptId, sentenceEn, contentMd })
        : updateMemoApi(id, { contentMd }),
    onSuccess: () => refreshScript(queryClient, scriptId),
    meta: { showsOwnError: true },
  });
};

export const useDeleteMemo = (scriptId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMemoApi,
    onSuccess: () => refreshScript(queryClient, scriptId),
  });
};
