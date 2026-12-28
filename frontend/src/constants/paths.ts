export const PAGE_PATH = {
  home: '/',
  login: '/login',
  signup: '/signup',
  script: {
    list: '/scripts',
    new: '/scripts/new',
    detail: (id: number | ':id') => `/scripts/${id}`,
    edit: (id: number | ':id') => `/scripts/${id}/edit`,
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
} as const;
