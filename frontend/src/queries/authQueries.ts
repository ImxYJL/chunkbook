import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { getMeApi, loginApi, logoutApi, signupApi } from '@/apis/authApi';
import type { Me } from '@/types/auth';
import { AUTH_QUERY_KEY } from './queryKeys';

/** 유저가 바뀔 때 앞 사람의 데이터가 보이지 않게 me만 남기고 모두 지운다. */
const removeUserData = (queryClient: QueryClient) =>
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== AUTH_QUERY_KEY.me[0],
  });

/** me가 바뀌면 GuestLayout이 홈으로 보낸다. 그래서 화면에서 따로 이동시키지 않는다. */
const startWithUser = (queryClient: QueryClient, me: Me) => {
  removeUserData(queryClient);
  queryClient.setQueryData(AUTH_QUERY_KEY.me, me);
};

/** 지금 로그인한 유저. 로그인하지 않았으면 null, 아직 모르면 undefined. */
export const useMe = () =>
  useQuery({
    queryKey: AUTH_QUERY_KEY.me,
    queryFn: getMeApi,
    staleTime: Infinity, // 로그인하거나 로그아웃할 때만 바뀐다
  });

export const useSignup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signupApi,
    onSuccess: (me) => startWithUser(queryClient, me),
    meta: { showsOwnError: true },
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (me) => startWithUser(queryClient, me),
    meta: { showsOwnError: true },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutApi,
    onSuccess: async () => {
      // me를 다시 부른다. null이 오면 AppLayout이 로그인 화면으로 보내고,
      // 로그아웃할 때 지워진 CSRF 쿠키도 이때 새로 받는다.
      await queryClient.resetQueries({ queryKey: AUTH_QUERY_KEY.me });
      // 보던 화면이 닫힌 뒤에 지운다. 먼저 지우면 화면이 데이터를 다시 부른다.
      removeUserData(queryClient);
    },
  });
};
