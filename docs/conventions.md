# 코드 규칙

최소한만 적는다. 쓰다가 불편하면 고친다.

## 버전

| | |
| --- | --- |
| 백엔드 | Java 21, Spring Boot 4.2, Gradle 9.9, Flyway |
| DB | PostgreSQL 17 |
| 프론트 | React 19, TypeScript 7, Vite 8, Tailwind 4, oxlint, Vitest |

정확한 버전은 `backend/build.gradle`, `frontend/package.json`, `docker-compose.yml`이 기준이다. 메이저 버전은 기능과 섞지 않고 따로 PR로 올린다.

## 백엔드

- 패키지는 기능별로 나눈다: `auth`, `user`, `script`, `tag`, `memo`, `expression`, `review`, `home`. 그 안에 Controller, Service, Repository, 엔티티, DTO를 둔다. 에러 응답처럼 여러 기능이 같이 쓰는 것만 `common`에 둔다.
- Controller는 요청을 받고 응답을 주기만 한다. 규칙과 `@Transactional`은 Service에 둔다.
- **로그인 정보는 Controller까지만 안다.** Controller가 `@AuthenticationPrincipal`로 유저를 받아 `userId`만 Service에 넘긴다. Service와 Repository는 Spring Security를 import하지 않는다. 그래야 인증 방식이 바뀌어도 나머지 코드가 그대로다. 로그인을 만드는 `auth` 패키지만 예외다.
- Service는 클래스 하나로 쓴다. 구현이 둘 이상 필요해지기 전에는 인터페이스와 `ServiceImpl`로 나누지 않는다.
- 입력 형식은 요청 `record`에 Bean Validation(`@NotBlank`, `@Size`)으로 검사한다. 앞뒤 공백 지우기(`TextUtils.stripToNull`)처럼 검사하기 전에 다듬을 것은 `record`의 생성자에서 한다.
- 요청을 에러로 끝낼 때는 어디서든 `throw new ApiException(ErrorCode.NOT_FOUND)`처럼 던진다. 에러 응답은 `GlobalExceptionHandler` 하나에서 만들고, `ErrorCode`는 `api.md`의 에러 표와 맞춘다.
- 엔티티를 응답으로 내보내지 않는다. 요청과 응답은 `record`로 만든다: `ScriptRequest`, `ScriptResponse`.
- 엔티티에 setter를 만들지 않는다. `changeName()`처럼 뜻이 드러나는 메서드를 쓴다.
- Lombok은 `@Getter`, `@RequiredArgsConstructor`, `@NoArgsConstructor(access = PROTECTED)`만 쓴다.
- 연관관계는 단방향 `@ManyToOne(fetch = LAZY)`부터 시작한다. enum은 `@Enumerated(EnumType.STRING)`, 시간은 `Instant`.
- 내 데이터를 찾을 때는 항상 유저 조건을 같이 건다: `findByIdAndUserId`. 없으면 404.
- 표현을 바꾸는 Service 메서드(저장, 수정, 삭제, 별 체크, 채점)는 맨 앞에서 `userRepository.findWithLockById(userId)`로 유저 행을 잠근다. 같은 유저의 요청이 겹쳐도 차례대로 처리된다. 이유는 `decisions/domain.md`에 있다.
- 목록은 Repository에서 `limit + 1`개를 읽어 `PageResponse.of`로 만든다.
- "오늘"이나 "내일"이 들어가는 규칙은 지금 시간을 파라미터로 받는다. Controller가 `Instant.now()`를 넣는다(`ReviewService`). 안에서 직접 구하면 테스트에서 시간을 바꿀 수 없다. 시간을 한국 날짜로 바꾸는 일은 `KoreaDate`로 한다.
- 테이블은 Flyway로만 바꾼다. main에 들어간 마이그레이션 파일은 고치지 않고 새 파일을 만든다.
- 규칙이 있는 코드(합치기, 채점)에는 테스트를 쓴다. 기대값과 쓰는 방법은 `test-checklist.md`에 있다. 테스트 이름은 `@DisplayName`에 한국어로 적는다.

## 프론트

`frontend-conventions.md`에 따로 있다. API 타입은 `api.md`와 맞춘다.

## Git

- 커밋: `type: 한국어 설명`. type은 `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.
- 브랜치: 앱은 `feat/...`, 백엔드 연습은 `study/...`.
- 기능 하나에 PR 하나.
- 비밀번호와 키는 커밋하지 않는다. `.env`에 둔다.
