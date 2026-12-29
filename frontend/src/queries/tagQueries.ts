import { useQuery } from '@tanstack/react-query';
import { getTagsApi } from '@/apis/tagApi';
import { TAG_QUERY_KEY } from './queryKeys';

/** 지문에 붙어 있는 태그. 태그를 만들고 붙이는 일은 지문을 저장할 때 서버가 한다. */
export const useTags = () =>
  useQuery({
    queryKey: TAG_QUERY_KEY.all,
    queryFn: getTagsApi,
    select: ({ items }) => items,
  });
