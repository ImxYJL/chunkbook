# ERD v1

2026-12-22 확정, 2026-12-28에 `example.script_id`를, 2027-01-01에 `expression.importance`와 `memo`를 더했다. 실제 테이블은 `backend/src/main/resources/db/migration`의 SQL이 만든다. 구조를 바꿀 때는 새 마이그레이션 파일과 이 문서를 같이 고친다.

로그인 세션을 담는 `spring_session`, `spring_session_attributes`는 그림에 넣지 않았다. Spring Session이 혼자 쓰는 테이블이고 엔티티도 없다.

```mermaid
erDiagram
    users ||--o{ script : "작성"
    users ||--o{ expression : "소유"
    users ||--o{ tag : "소유"
    script |o--o{ expression : "출처 (지문 삭제 시 SET NULL)"
    expression ||--o{ example : "예문 (CASCADE)"
    script |o--o{ example : "예문의 출처 (지문 삭제 시 SET NULL)"
    script ||--o{ memo : "메모 (CASCADE)"
    expression |o--o{ review_log : "기록 (표현 삭제 시 SET NULL, 잔디 보존)"
    script ||--o{ script_tag : ""
    tag ||--o{ script_tag : ""
    expression ||--o{ expression_tag : ""
    tag ||--o{ expression_tag : ""

    users {
        bigint id PK
        varchar email UK "not null, 소문자 저장"
        varchar password_hash "not null"
        varchar name "nullable"
        varchar role "not null, default USER"
        timestamptz created_at "not null"
        timestamptz updated_at "not null"
    }
    script {
        bigint id PK
        bigint user_id FK "not null"
        varchar title "not null"
        varchar emoji "nullable"
        text body_md "not null"
        text translation_ko "nullable"
        timestamptz last_viewed_at "nullable"
        timestamptz created_at "not null"
        timestamptz updated_at "not null"
    }
    expression {
        bigint id PK
        bigint user_id FK "not null"
        bigint script_id FK "nullable, ON DELETE SET NULL"
        varchar type "not null, WORD/PHRASAL_VERB/CHUNK/SENTENCE"
        varchar phrasal_kind "nullable, LOGICAL/IDIOMATIC"
        text text_en "not null"
        text meaning_ko "not null"
        text source_en "nullable"
        text source_ko "nullable"
        int importance "not null, default 1, 1 보통/2 중요/3 필수"
        int check_count "not null, default 0"
        int level "not null, default 1, 1~5"
        timestamptz next_review_at "not null, default now()"
        timestamptz created_at "not null"
        timestamptz updated_at "not null"
    }
    example {
        bigint id PK
        bigint user_id FK "not null"
        bigint expression_id FK "not null, ON DELETE CASCADE"
        bigint script_id FK "nullable, ON DELETE SET NULL"
        text en "not null"
        text ko "nullable"
        timestamptz created_at "not null"
        timestamptz updated_at "not null"
    }
    memo {
        bigint id PK
        bigint user_id FK "not null"
        bigint script_id FK "not null, ON DELETE CASCADE"
        text sentence_en "nullable, null이면 지문 전체에 단 메모"
        text content_md "not null"
        timestamptz created_at "not null"
        timestamptz updated_at "not null"
    }
    review_log {
        bigint id PK
        bigint user_id FK "not null"
        bigint expression_id FK "nullable, ON DELETE SET NULL"
        varchar result "not null, UNKNOWN/PASS/KNOWN"
        varchar source "not null, FLASHCARD/CHECK"
        timestamptz reviewed_at "not null, default now()"
    }
    tag {
        bigint id PK
        bigint user_id FK "not null"
        varchar name "not null"
        timestamptz created_at "not null"
        timestamptz updated_at "not null"
    }
    script_tag {
        bigint script_id PK, FK "ON DELETE CASCADE"
        bigint tag_id PK, FK "ON DELETE CASCADE"
    }
    expression_tag {
        bigint expression_id PK, FK "ON DELETE CASCADE"
        bigint tag_id PK, FK "ON DELETE CASCADE"
    }
```

## 제약과 인덱스
- PK는 전부 bigint IDENTITY.
- `users`: `unique(email)`, 저장 전에 소문자로.
- `expression`: `unique(user_id, lower(trim(text_en)))` 함수 인덱스. 원문 대소문자는 그대로 저장(문장 타입의 "I" 등).
- `tag`: `unique(user_id, lower(trim(name)))`.
- `review_log`: 인덱스 `(user_id, reviewed_at)` (잔디).
- `expression`: 인덱스 `(user_id, next_review_at)` (오늘의 카드).
- FK 인덱스: `script(user_id)`, `expression(script_id)`, `example(expression_id)`, `example(script_id)`, `memo(script_id)`, `review_log(expression_id)`. Postgres는 FK 컬럼에 인덱스를 자동으로 만들지 않아서, 목록 조회와 삭제에 쓰는 것만 넣었다.

## 서비스 규칙 (DB가 아니라 코드에서)
- 빈 문자열은 null로 바꿔서 저장.
- phrasal_kind는 type이 PHRASAL_VERB일 때만.
- 같은 표현 저장 시 오류 대신 합치기: 첫 출처는 source_en/ko와 script_id, 두 번째부터는 example에 추가하고 그 예문의 script_id에 지문을 남긴다. importance는 둘 중 높은 쪽을 남긴다.
- 표현을 바꾸는 요청(저장, 수정, 삭제, 별 체크, 채점)과 태그를 만드는 요청(지문 만들기, 수정)은 먼저 유저 행을 잠가서 한 유저의 요청을 차례대로 처리한다. unique 인덱스는 잠금을 빠뜨린 코드가 생겨도 중복이 들어가지 못하게 막는 마지막 장치다.
- 지문 있는 표현에는 expression_tag를 달지 않음(지문 태그로 검색). 지문 없는 표현에 태그를 다는 기능은 아직 없어서 expression_tag는 비어 있다.
- 태그는 이름으로 찾고 없으면 만든다. 대소문자만 다르면 같은 태그이고, 이름은 나중에 적은 것으로 바꾼다. 어느 지문에도 붙어 있지 않은 태그는 지우지 않고 목록에서만 뺀다.
- 채점: KNOWN → 복습할 때가 된 카드(next_review_at이 지남)만 level +1(최대 5)이고 아니면 그대로, UNKNOWN → level 1과 check_count +1, PASS → level 유지하고 내일 다시. next_review_at 같이 갱신.
- 단어장 체크(source=CHECK, result=UNKNOWN)는 check_count만 올리고 level, next_review_at, 잔디에 영향 없음.
- 잔디: source=FLASHCARD 기록만 날짜별로 셈.
- 표현 수정에서 별을 줄이면: 줄인 만큼 최근 CHECK 로그를 지우고 check_count를 줄인다. 늘리면 CHECK 로그도 같이 남긴다. 한 트랜잭션. FLASHCARD 로그는 잔디라서 지우지 않는다.
- 모든 조회, 수정, 삭제에 로그인 유저 조건(`findByIdAndUserId`), 남의 것은 404.
- script 열람 시 last_viewed_at은 별도 쿼리로 갱신(updated_at 안 건드리게).

## 감수한 것
- 연결 테이블(script_tag, expression_tag)에는 user_id 없음. 소유권은 부모에서 확인.
- 출처 문장이 expression(첫 번째)과 example(두 번째부터) 두 군데에 나뉘어 있음. "이 지문의 표현"을 찾을 때 둘 다 봐야 함.
- 표현을 지우면 review_log는 expression_id 없는 기록으로 남음.
