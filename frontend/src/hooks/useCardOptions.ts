import { useSearchParams } from 'react-router';
import type { ReviewCardFilter } from '@/apis/reviewApi';
import type { ExpressionType } from '@/types/expression';
import type { CardPool } from '@/types/review';

export type CardOptions = ReviewCardFilter & {
  isKoFirst: boolean;
};

const DEFAULT_TYPES = 'PHRASAL_VERB,CHUNK,WORD';

const toList = (value: string) => value.split(',').filter(Boolean);

/**
 * 어떤 카드를 어떻게 볼지. 카드 고르기, 지문 고르기, 플래시카드가 같이 쓴다.
 *
 * 주소(?pool=SCRIPT&scriptIds=5,8)에 두어서 새로고침해도 고른 것이 남고,
 * 카드를 보다가 뒤로 가면 고르던 화면이 그대로 나온다.
 */
export const useCardOptions = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const options: CardOptions = {
    pool: (searchParams.get('pool') ?? 'TODAY') as CardPool,
    types: toList(searchParams.get('types') ?? DEFAULT_TYPES) as ExpressionType[],
    scriptIds: toList(searchParams.get('scriptIds') ?? '').map(Number),
    isKoFirst: searchParams.get('first') !== 'en',
  };

  const changeOptions = (changed: Partial<CardOptions>) => {
    const { pool, types, scriptIds, isKoFirst } = { ...options, ...changed };

    setSearchParams(
      {
        pool,
        types: types.join(','),
        scriptIds: scriptIds.join(','),
        first: isKoFirst ? 'ko' : 'en',
      },
      { replace: true, preventScrollReset: true },
    );
  };

  return { options, changeOptions };
};
