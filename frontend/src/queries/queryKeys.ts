import type { ExpressionFilter } from '@/apis/expressionApi';
import type { ReviewCardFilter } from '@/apis/reviewApi';
import type { ScriptFilter } from '@/apis/scriptApi';
import type { ExpressionType } from '@/types/expression';

export const AUTH_QUERY_KEY = {
  me: ['auth', 'me'],
} as const;

export const SCRIPT_QUERY_KEY = {
  all: ['scripts'],
  lists: ['scripts', 'list'],
  list: (filter: ScriptFilter) => ['scripts', 'list', filter],
  detail: (id: number) => ['scripts', 'detail', id],
  edit: (id: number) => ['scripts', 'edit', id],
} as const;

export const TAG_QUERY_KEY = {
  all: ['tags'],
} as const;

export const EXPRESSION_QUERY_KEY = {
  all: ['expressions'],
  lists: ['expressions', 'list'],
  list: (filter: ExpressionFilter) => ['expressions', 'list', filter],
  detail: (id: number) => ['expressions', 'detail', id],
} as const;

export const HOME_QUERY_KEY = {
  all: ['home'],
} as const;

export const REVIEW_QUERY_KEY = {
  counts: ['reviews', 'count'],
  count: (types: ExpressionType[]) => ['reviews', 'count', types],
  cards: (filter: ReviewCardFilter) => ['reviews', 'cards', filter],
} as const;
