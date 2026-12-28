# chunkbook

영어 지문에서 표현을 저장하고 플래시카드로 외우는 앱. `backend/`는 Spring Boot, `frontend/`는 React + Vite.

작업 전에 읽을 문서:

- `docs/conventions.md`: 버전, 백엔드, Git 규칙
- `docs/frontend-conventions.md`: 프론트 폴더 구조와 코드 규칙
- `docs/api.md`: 프론트와 백엔드의 API 약속. API를 바꾸면 같이 고친다
- `docs/erd.md`: 테이블과 서비스 규칙
- `docs/test-checklist.md`: 중요한 규칙의 기대값과 테스트 쓰는 법
- `docs/decisions/`: 왜 그렇게 정했는지

지킬 것:

- 실무에서 널리 쓰는 도구와 방식을 쓰되, 스프링을 배우는 사람이 읽을 수 있어야 한다. Controller, Service, Repository 기본 구조로 쓴다.
- 추상화와 분리는 필요해졌을 때 한다. 미리 만들지 않는다.
- 인증은 실제 유저를 여러 명 받는다고 보고 기본 보안을 지킨다. 그 이상은 필요해질 때 더한다.
- 테스트의 기대값은 `docs/test-checklist.md`에서 가져온다. 테스트를 통과시키려고 기대값을 고치지 않는다.
- `study/...` 브랜치는 직접 짜며 공부하는 곳이다. 부탁받지 않으면 코드를 대신 쓰지 않고 힌트와 리뷰만 준다.
- PR 설명은 나중에 처음 보는 사람도 이해하게 자세히 쓴다. 무엇을 했는지뿐 아니라 어떤 상황에서 왜 그렇게 정했는지, 무엇을 일부러 뺐는지 문장으로 풀어 쓴다.
- 커밋에 AI 표시를 남기지 않는다. `Co-Authored-By`, `Claude-Session` 줄을 넣지 않고, 커밋 작성자도 레포 주인으로 한다. 작성자가 Claude면 스쿼시 머지할 때 GitHub이 `Co-authored-by` 줄을 붙인다.

명령:

- DB 켜기: `docker compose up -d`
- 백엔드 (`backend/`): `./gradlew bootRun`, `./gradlew test` (Docker가 켜져 있어야 한다)
- 프론트 (`frontend/`): `npm run dev`, `npm run format`, `npm run lint`, `npm test`, `npm run build`
