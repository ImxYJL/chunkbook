# chunkbook

영어 회화 공부용 청크(표현) 단어장 풀스택 프로젝트 · backend: Spring Boot / frontend: React + Vite

## 실행하기

Docker, JDK 21, Node 22.22 이상이 필요하다.

```sh
docker compose up -d                       # DB
cd backend && ./gradlew bootRun            # API, http://localhost:8080
cd frontend && npm install && npm run dev  # 화면, http://localhost:5173
```

백엔드와 프론트는 터미널을 따로 열어 켠다. 화면은 5173으로 들어간다.
