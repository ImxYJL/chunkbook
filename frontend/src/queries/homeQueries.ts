import { useQuery } from '@tanstack/react-query';
import { getHomeApi } from '@/apis/homeApi';
import { HOME_QUERY_KEY } from './queryKeys';

export const useHome = () =>
  useQuery({
    queryKey: HOME_QUERY_KEY.all,
    queryFn: getHomeApi,
    staleTime: 0, // 지문을 열거나 카드를 넘기기만 해도 바뀌므로, 들어올 때마다 새로 받는다
  });
