import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { Button } from './Button';

type MoreButtonProps = {
  query: Pick<
    UseInfiniteQueryResult,
    'hasNextPage' | 'isFetchingNextPage' | 'fetchNextPage'
  >;
};

/** 목록 끝에 놓는 "더 보기". 더 부를 것이 없으면 보이지 않는다. */
export const MoreButton = ({ query }: MoreButtonProps) =>
  query.hasNextPage && (
    <Button
      variant="text"
      onClick={() => query.fetchNextPage()}
      disabled={query.isFetchingNextPage}
      className="mx-auto mt-2 block px-6"
    >
      더 보기
    </Button>
  );
