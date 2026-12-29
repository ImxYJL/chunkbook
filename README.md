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

휴대폰이나 아이패드로 보려면 프론트를 `npm run dev -- --host`로 켜고, 같은 와이파이에서 터미널에 나오는 `Network` 주소로 들어간다.

`git pull`로 새 코드를 받으면 백엔드는 `Ctrl+C`로 끄고 다시 켠다. 켜 둔 채로는 예전 코드가 그대로 돌아서, 화면은 새것인데 API가 없다고 나온다. 프론트는 저절로 바뀌고, `package.json`이 바뀌었을 때만 `npm install`을 다시 한다.
