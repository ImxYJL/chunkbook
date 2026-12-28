import { MutationCache, QueryClient } from '@tanstack/react-query';
import { useToastStore } from '@/store/useToastStore';
import { getErrorMessage } from '@/utils/error';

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
      retry: 1,
      refetchOnWindowFocus: false,
      // 보여 줄 데이터가 하나도 없을 때만 에러 화면으로 바꾼다.
      // 다시 불러오다 실패한 것이면 보던 화면을 그대로 둔다.
      throwOnError: (_, query) => query.state.data === undefined,
    },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _onMutateResult, mutation) => {
      if (mutation.meta?.showsOwnError) return;

      useToastStore.getState().showToast(getErrorMessage(error));
    },
  }),
});
