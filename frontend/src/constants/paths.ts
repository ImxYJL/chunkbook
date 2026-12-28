export const PAGE_PATH = {
  home: '/',
  login: '/login',
  signup: '/signup',
} as const;

export const API_ENDPOINT = {
  auth: {
    signup: '/auth/signup',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
} as const;
