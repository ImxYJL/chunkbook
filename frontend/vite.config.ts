import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { tsconfigPaths: true },
  server: {
    // 배포하면 nginx가 하는 일을 개발할 때는 Vite가 한다.
    // 브라우저가 보기에 화면과 API의 주소가 같아서 쿠키가 그대로 오가고 CORS 설정이 필요 없다.
    proxy: { '/api': 'http://localhost:8080' },
  },
  build: {
    // 대부분이 React 같은 라이브러리라, 페이지마다 나눠 받게 해도 거의 줄지 않는다.
    chunkSizeWarningLimit: 600,
  },
});
