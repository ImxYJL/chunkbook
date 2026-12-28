import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { AUTH_QUERY_KEY } from '@/queries/queryKeys';
import { useToastStore } from '@/store/useToastStore';
import { getErrorCode, getErrorMessage, isTemporaryError } from '@/utils/error';

declare module '@tanstack/react-query' {
  // 라이브러리의 타입에 덧붙이는 것이라 interface로만 쓸 수 있다.
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface Register {
    mutationMeta: { showsOwnError?: boolean };
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => failureCount < 1 && isTemporaryError(error),
      // 보여 줄 데이터가 하나도 없을 때만 에러 화면으로 바꾼다.
      // 다시 불러오다 실패한 것이면 보던 화면을 그대로 두고 아래의 토스트로만 알린다.
      throwOnError: (error, query) =>
        query.state.data === undefined && getErrorCode(error) !== 'UNAUTHENTICATED',
    },
    mutations: {
      // 인터넷이 끊긴 채로 저장을 누르면, 다시 이어질 때까지 기다리지 않고 바로 실패를 알린다.
      networkMode: 'always',
    },
  },
  queryCache: new QueryCache({
    onError: (error, query) => {
      // 보는 중에 로그인이 풀렸다. me를 비우면 AppLayout이 로그인 화면으로 보낸다.
      if (getErrorCode(error) === 'UNAUTHENTICATED') {
        queryClient.setQueryData(AUTH_QUERY_KEY.me, null);
        return;
      }
      if (query.state.data !== undefined) {
        useToastStore.getState().showToast(getErrorMessage(error));
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _onMutateResult, mutation) => {
      if (mutation.meta?.showsOwnError) return;

      useToastStore.getState().showToast(getErrorMessage(error));
    },
  }),
});
