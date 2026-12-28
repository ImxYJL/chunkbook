import type { ExpressionFilter } from '@/apis/expressionApi';

export const AUTH_QUERY_KEY = {
  me: ['auth', 'me'],
} as const;

export const SCRIPT_QUERY_KEY = {
  all: ['scripts'],
  lists: ['scripts', 'list'],
  detail: (id: number) => ['scripts', 'detail', id],
  edit: (id: number) => ['scripts', 'edit', id],
} as const;

export const EXPRESSION_QUERY_KEY = {
  all: ['expressions'],
  lists: ['expressions', 'list'],
  list: (filter: ExpressionFilter) => ['expressions', 'list', filter],
  detail: (id: number) => ['expressions', 'detail', id],
} as const;
