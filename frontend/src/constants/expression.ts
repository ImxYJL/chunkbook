/** 고르는 화면에 이 순서대로 나온다. */
export const EXPRESSION_TYPE_LABEL = {
  PHRASAL_VERB: '구동사',
  CHUNK: '청크',
  WORD: '단어',
  SENTENCE: '문장',
} as const;

/** 구동사의 종류. 종류가 구동사일 때만 고른다. */
export const PHRASAL_KIND_LABEL = {
  LOGICAL: '논리형',
  IDIOMATIC: '통짜형',
} as const;
