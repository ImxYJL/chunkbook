import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  createScriptApi,
  deleteScriptApi,
  getScriptApi,
  getScriptsApi,
  type SaveScriptReq,
  updateScriptApi,
} from '@/apis/scriptApi';
import { EXPRESSION_QUERY_KEY, SCRIPT_QUERY_KEY } from './queryKeys';

export const useScripts = () =>
  useInfiniteQuery({
    queryKey: SCRIPT_QUERY_KEY.lists,
    queryFn: ({ pageParam }) => getScriptsApi(pageParam),
    initialPageParam: null as string | null, // 첫 쪽은 cursor 없이 부른다
    getNextPageParam: ({ nextCursor }) => nextCursor,
    select: ({ pages }) => pages.flatMap(({ items }) => items),
  });

export const useScript = (id: number) =>
  useQuery({
    queryKey: SCRIPT_QUERY_KEY.detail(id),
    queryFn: () => getScriptApi(id),
  });

/**
 * 편집을 시작할 글. 보기 화면이 갖고 있던 글을 쓰지 않고 항상 새로 받는다.
 * 다른 기기에서 고친 글이 있는데 예전 글로 시작하면, 저장할 때 그 내용을 덮어쓴다.
 */
export const useScriptForEdit = (id: number) =>
  useQuery({
    queryKey: SCRIPT_QUERY_KEY.edit(id),
    queryFn: () => getScriptApi(id),
    gcTime: 0, // 편집을 마치면 바로 버린다
    staleTime: Infinity, // 쓰는 동안에는 다시 받지 않는다
  });

/** id가 있으면 그 지문을 고치고, 없으면 새로 만든다. */
export const useSaveScript = (id?: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (req: SaveScriptReq) =>
      id === undefined ? createScriptApi(req) : updateScriptApi(id, req),
    onSuccess: (script) => {
      queryClient.setQueryData(SCRIPT_QUERY_KEY.detail(script.id), script);
      queryClient.invalidateQueries({ queryKey: SCRIPT_QUERY_KEY.lists });
      // 표현 상세에 지문 제목이 나온다
      queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.all });
    },
    meta: { showsOwnError: true },
  });
};

export const useDeleteScript = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteScriptApi,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: SCRIPT_QUERY_KEY.detail(id) });
      queryClient.invalidateQueries({ queryKey: SCRIPT_QUERY_KEY.lists });
      queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.all });
    },
  });
};
