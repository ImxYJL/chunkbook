import type {
  EXPRESSION_TYPE_LABEL,
  PHRASAL_KIND_LABEL,
} from '@/constants/expression';

export type ExpressionType = keyof typeof EXPRESSION_TYPE_LABEL;
export type PhrasalKind = keyof typeof PHRASAL_KIND_LABEL;

export type Expression = {
  id: number;
  type: ExpressionType;
  phrasalKind: PhrasalKind | null;
  textEn: string;
  meaningKo: string;
  /** 처음 저장한 문장. 그 뒤에 저장한 문장은 examples에 있다. */
  sourceEn: string | null;
  sourceKo: string | null;
  script: { id: number; title: string } | null;
  examples: { id: number; en: string; ko: string | null }[];
  /** 별 개수 */
  checkCount: number;
  level: number;
  nextReviewAt: string;
  createdAt: string;
  updatedAt: string;
};

/** 단어장의 한 줄 */
export type ExpressionItem = Pick<
  Expression,
  'id' | 'type' | 'textEn' | 'meaningKo' | 'checkCount' | 'script'
>;
