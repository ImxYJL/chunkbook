import type { REVIEW_RESULT_LABEL } from '@/constants/review';
import type { Expression } from './expression';

/** 어떤 표현을 카드로 볼지. 오늘 복습, 전체 섞기, 지문 고르기, 자주 모르는 것. */
export type CardPool = 'TODAY' | 'ALL' | 'SCRIPT' | 'MARKED';

export type ReviewResult = keyof typeof REVIEW_RESULT_LABEL;

/** 플래시카드 한 장 */
export type ReviewCard = Pick<
  Expression,
  'id' | 'type' | 'textEn' | 'meaningKo' | 'script'
> & {
  /** 출처 문장. 출처가 없는 표현이면 첫 번째 예문. */
  sentenceEn: string;
  sentenceKo: string | null;
};
