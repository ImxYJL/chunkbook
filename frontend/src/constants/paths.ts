export const PAGE_PATH = {
  home: '/',
  login: '/login',
  signup: '/signup',
  script: {
    list: '/scripts',
    listOfTag: (tagId: number) => `/scripts?tagId=${tagId}`,
    new: '/scripts/new',
    detail: (id: number | ':id') => `/scripts/${id}`,
    edit: (id: number | ':id') => `/scripts/${id}/edit`,
    foundExpressions: (id: number | ':id') => `/scripts/${id}/found-expressions`,
  },
  expression: {
    list: '/expressions',
    detail: (id: number) => `/expressions?expr=${id}`,
    listOfScript: (scriptId: number) => `/expressions?scriptId=${scriptId}`,
  },
  card: {
    start: '/cards',
    scripts: '/cards/scripts',
    play: '/cards/play',
  },
} as const;

export const API_ENDPOINT = {
  auth: {
    signup: '/auth/signup',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  script: {
    list: '/scripts',
    detail: (id: number) => `/scripts/${id}`,
  },
  memo: {
    list: '/memos',
    detail: (id: number) => `/memos/${id}`,
  },
  tag: '/tags',
  expression: {
    list: '/expressions',
    detail: (id: number) => `/expressions/${id}`,
    bulk: '/expressions/bulk',
    checks: '/expressions/checks',
  },
  review: {
    list: '/reviews',
    counts: '/reviews/counts',
    cards: '/reviews/cards',
  },
  home: '/home',
} as const;
