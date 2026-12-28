import axios from 'axios';

// CSRF 토큰(XSRF-TOKEN 쿠키)을 X-XSRF-TOKEN 헤더에 넣는 일은 axios가 기본으로 해 준다.
export const axiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10_000,
});
