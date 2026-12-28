export const AUTH_QUERY_KEY = {
  me: ['auth', 'me'],
} as const;

export const SCRIPT_QUERY_KEY = {
  lists: ['scripts', 'list'],
  detail: (id: number) => ['scripts', 'detail', id],
  edit: (id: number) => ['scripts', 'edit', id],
} as const;
