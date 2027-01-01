# API 약속

프론트와 백엔드가 지킬 약속이다. 백엔드 코드를 갈아 끼워도 이 문서대로 동작하면 프론트는 고치지 않는다. 약속을 바꿀 때는 이 문서부터 고친다.

| 메서드와 URL | 하는 일 |
| --- | --- |
| `POST /api/auth/signup` | 가입하고 바로 로그인 |
| `POST /api/auth/login` | 로그인 |
| `POST /api/auth/logout` | 로그아웃 |
| `GET /api/auth/me` | 지금 로그인한 유저 |
| `GET /api/scripts` | 지문 목록 |
| `POST /api/scripts` | 지문 만들기 |
| `GET /api/scripts/{id}` | 지문 보기 (이 지문의 표현과 메모 포함) |
| `PUT /api/scripts/{id}` | 지문 수정 |
| `DELETE /api/scripts/{id}` | 지문 삭제 |
| `POST /api/memos` | 지문이나 문장에 메모 달기 |
| `PUT /api/memos/{id}` | 메모 수정 |
| `DELETE /api/memos/{id}` | 메모 삭제 |
| `GET /api/tags` | 지문에 붙어 있는 태그 목록 |
| `GET /api/expressions` | 단어장 목록 |
| `POST /api/expressions` | 표현 저장 (이미 있으면 합치기) |
| `POST /api/expressions/bulk` | 표현 여러 개 한 번에 저장 |
| `GET /api/expressions/{id}` | 표현 상세 |
| `PUT /api/expressions/{id}` | 표현 수정 |
| `DELETE /api/expressions/{id}` | 표현 삭제 |
| `POST /api/expressions/checks` | 별 체크 (여러 개 한 번에) |
| `GET /api/reviews/counts` | 카드 고르기 화면의 장수 |
| `GET /api/reviews/cards` | 플래시카드로 볼 카드 |
| `POST /api/reviews` | 카드 한 장 채점 |
| `GET /api/home` | 홈 화면 (잔디, 오늘의 문장과 표현, 최근 본 지문) |

## 공통 규칙

- 요청과 응답은 JSON이고 필드 이름은 camelCase다.
- 시간은 UTC ISO 8601 문자열이다. 예: `"2026-12-28T06:46:20Z"`. "오늘"과 "내일"은 한국 시간(Asia/Seoul)으로 계산한다.
- 값이 없으면 필드를 빼지 않고 `null`로 준다.
- 문자열은 앞뒤 공백을 지우고 저장한다. 빈 문자열은 `null`과 같다. 지문 본문, 메모 내용, 비밀번호는 받은 그대로 쓴다.
- `PUT`은 화면의 수정 폼 전체를 보낸다. 빠진 필드는 `null`로 본다.
- 내 것이 아닌 id를 URL이나 요청 본문에 넣으면 `404`다. 목록을 거르는 쿼리에 넣으면 결과가 비어 있을 뿐이다.

### 길이 제한

넘으면 `400`이다. 제한이 없으면 누구나 아주 큰 데이터를 보낼 수 있고, DB 컬럼이나 인덱스 한계에 걸리면 `500`이 난다.

| 필드 | 최대 |
| --- | --- |
| `name` | 50자 |
| `email` | 100자 |
| `title` | 200자 |
| `emoji` | 20자 |
| `bodyMd`, `translationKo` | 50,000자 |
| `tags` | 10개, 하나에 50자 |
| `textEn`, `meaningKo` | 500자 |
| `contentMd` | 5,000자 |
| `sourceEn`, `sourceKo`, `examples[].en`, `examples[].ko`, `sentenceEn` | 2,000자 |
| `examples` | 20개 |
| `checkCount` | 999 |
| `expressionIds`, `scriptIds`, 한 번에 저장하는 `expressions` | 100개 |

### 로그인 상태

프론트와 API는 같은 주소로 서비스한다. 배포하면 nginx가, 개발할 때는 Vite가 `/api`를 백엔드로 넘긴다. 주소가 같으니 CORS 설정은 필요 없다.

세션 쿠키를 쓴다. 쿠키는 브라우저가 알아서 보내므로 프론트가 토큰을 저장하지 않고, JavaScript로 읽을 수도 없다. 로그인은 30일 동안 유지되고, 서버를 다시 켜도 풀리지 않는다. 가입, 로그인, 로그아웃을 뺀 모든 API는 로그인하지 않으면 `401`이다.

쿠키 방식은 CSRF 방어가 필요하다. 서버가 `XSRF-TOKEN` 쿠키를 주면, 프론트는 `POST`, `PUT`, `DELETE`를 보낼 때 그 값을 `X-XSRF-TOKEN` 헤더에 넣는다. axios는 이 이름을 기본으로 알고 있어서 따로 할 일이 없다. 앱을 켤 때 `GET /api/auth/me`를 먼저 부르면 로그인 전이라 `401`이 와도 이 쿠키를 받는다. 로그아웃하면 이 쿠키도 지워지므로 그때 `GET /api/auth/me`를 한 번 더 부른다. 부르지 않으면 바로 다시 로그인할 때 첫 요청이 `403`으로 실패한다.

### 목록

`cursor`와 `limit`(기본 20, 최대 100이고 넘으면 `400`)을 받는다. 최근에 만든 것부터 준다. 다음 쪽은 받은 `nextCursor`를 그대로 `cursor`에 넣어 부르고, `null`이면 끝이다.

```json
{ "items": [], "nextCursor": "120" }
```

### 에러

```json
{
  "code": "INVALID_INPUT",
  "message": "입력한 값을 확인해 주세요.",
  "fieldErrors": [{ "field": "title", "message": "제목을 입력해 주세요." }]
}
```

프론트는 `code`로 분기하고, `message`는 화면에 그대로 보여 줘도 된다. `fieldErrors`는 `INVALID_INPUT`이 아니면 빈 배열이다.

| 상태 | code | 언제 |
| --- | --- | --- |
| 400 | `INVALID_INPUT` | 필수값이 없거나 형식이 틀림 |
| 401 | `UNAUTHENTICATED` | 로그인하지 않음 |
| 401 | `LOGIN_FAILED` | 이메일이나 비밀번호가 틀림. 어느 쪽인지는 알려 주지 않는다 |
| 403 | `FORBIDDEN` | CSRF 토큰이 없거나 틀림 |
| 404 | `NOT_FOUND` | 없거나 **남의 것**. 남의 데이터가 있다는 사실도 알려 주지 않는다 |
| 409 | `EMAIL_TAKEN` | 이미 가입한 이메일 |
| 409 | `EXPRESSION_DUPLICATED` | 수정한 영어가 내 다른 표현과 같음 |
| 429 | `TOO_MANY_REQUESTS` | 로그인이나 가입을 짧은 시간에 너무 여러 번 함. 스프링이 아니라 nginx가 답한다 |
| 500 | `INTERNAL_ERROR` | 예상하지 못한 서버 오류. 자세한 내용은 서버 로그에만 남긴다 |

### 정해진 값

| 이름 | 값 |
| --- | --- |
| `type` | `WORD` 단어, `PHRASAL_VERB` 구동사, `CHUNK` 청크, `SENTENCE` 문장 |
| `phrasalKind` | `LOGICAL` 논리형, `IDIOMATIC` 통짜형. `type`이 `PHRASAL_VERB`일 때만 보낼 수 있고, 안 정했으면 `null` |
| `importance` | `1` 보통, `2` 중요, `3` 필수. 숫자가 클수록 중요하다 |
| `result` | `UNKNOWN` 모르겠다, `PASS` 패스, `KNOWN` 암기함 |

## 로그인

### `POST /api/auth/signup` → 201

```json
{ "name": "홍길동", "email": "me@example.com", "password": "8자 이상" }
```

- 셋 다 필수다.
- 이메일은 소문자로 바꿔 저장한다. 로그인할 때도 똑같이 바꿔서 찾는다.
- 비밀번호는 8자 이상, UTF-8로 72바이트 이하다(BCrypt가 받을 수 있는 최대 길이).
- 응답은 `me`와 같고, 바로 로그인된 상태가 된다.

### `POST /api/auth/login` → 200

```json
{ "email": "me@example.com", "password": "..." }
```

응답은 `me`와 같다.

### `POST /api/auth/logout` → 204

이미 로그아웃된 상태로 불러도 `204`다.

### `GET /api/auth/me` → 200

```json
{ "id": 1, "email": "me@example.com", "name": "홍길동" }
```

## 지문

### `GET /api/scripts` → 200

`tagId`를 넣으면 그 태그가 붙은 지문만 준다.

`items`의 모양이다. 목록에는 본문을 넣지 않고, 태그는 이름만 넣는다.

```json
{
  "id": 5,
  "title": "주말에 피아노 연습한 이야기",
  "emoji": "🎹",
  "tagNames": ["피아노", "취미"],
  "expressionCount": 12,
  "createdAt": "2026-12-28T06:46:20Z"
}
```

### `POST /api/scripts` → 201, `PUT /api/scripts/{id}` → 200

```json
{
  "title": "주말에 피아노 연습한 이야기",
  "emoji": "🎹",
  "tags": ["피아노", "취미"],
  "bodyMd": "I kept **putting it off** because work was crazy.",
  "translationKo": "일이 너무 바빠서 계속 미뤘어."
}
```

- `title`과 `bodyMd`는 필수다.
- `tags`는 태그 이름이다. 보낸 목록과 똑같이 맞추고, 처음 보는 이름이면 태그를 새로 만든다. 이어진 공백은 한 칸으로 바꾸고 빈 이름은 버린다.
- 대소문자만 다르면 같은 태그로 본다. 이름은 방금 보낸 것으로 바뀌고, 이 태그가 붙은 다른 지문에서도 그렇게 보인다.
- 응답은 `GET /api/scripts/{id}`와 같다.
- 본문을 고쳐도 이미 저장한 표현은 바뀌거나 지워지지 않는다.

### `GET /api/scripts/{id}` → 200

```json
{
  "id": 5,
  "title": "주말에 피아노 연습한 이야기",
  "emoji": "🎹",
  "tags": [{ "id": 3, "name": "피아노" }, { "id": 7, "name": "취미" }],
  "bodyMd": "I kept **putting it off** because work was crazy.",
  "translationKo": "일이 너무 바빠서 계속 미뤘어.",
  "expressions": [
    {
      "id": 31,
      "type": "PHRASAL_VERB",
      "textEn": "put off",
      "meaningKo": "미루다",
      "sentences": ["I kept **putting it off** because work was crazy."]
    }
  ],
  "memos": [
    {
      "id": 3,
      "sentenceEn": "I kept putting it off because work was crazy.",
      "contentMd": "**kept ~ing**: 그만두지 않고 계속 ~했다"
    }
  ],
  "createdAt": "2026-12-28T06:46:20Z",
  "updatedAt": "2026-12-28T06:46:20Z"
}
```

- **이 지문의 표현**은 출처 문장이나 예문이 이 지문에서 온 표현이다. `expressions`, 목록의 `expressionCount`, 단어장의 `scriptId`, 플래시카드의 `scriptIds`가 모두 이 기준을 쓴다.
- `expressions`는 표현을 저장한 순서다. `sentences`는 그 표현의 문장 중에서 이 지문에서 온 것들이다.
- 프론트는 `sentences`에서 `**`로 감싼 부분을 본문에서 찾아 표시한다. `**`가 없으면 문장 전체를 표시한다. 본문과 비교할 때는 `**`, `==` 같은 기호를 빼고, 줄바꿈과 이어진 공백은 한 칸으로 본다. 본문을 고쳐서 문장을 찾을 수 없으면 표시하지 않고 표현 목록에만 보여 준다. 글자 위치는 저장하지 않는다.
- `memos`는 메모를 단 순서다. `sentenceEn`이 `null`이면 지문 전체에 단 메모다. 프론트는 `sentenceEn`을 본문에서 찾아 그 문단 아래에 보여 준다. 비교하는 방법은 위와 같고, 찾을 수 없으면 지문 맨 아래에 문장과 함께 보여 준다.
- `tags`와 목록의 `tagNames`는 먼저 만든 태그부터 준다. 적은 순서는 저장하지 않는다.
- 부를 때마다 "최근 본 시간"이 바뀐다. `updatedAt`은 그대로다.

### `DELETE /api/scripts/{id}` → 204

이 지문의 표현과 예문은 지워지지 않고 지문 연결만 끊긴다. 메모는 같이 지워진다.

## 메모

지문이나 지문의 한 문장에 다는 설명이다. 표현과 달리 카드나 단어장에 나오지 않는다. 메모만 부르는 API는 없고 지문을 열 때 같이 온다.

### `POST /api/memos` → 201

```json
{
  "scriptId": 5,
  "sentenceEn": "I kept putting it off because work was crazy.",
  "contentMd": "**kept ~ing**: 그만두지 않고 계속 ~했다"
}
```

- `scriptId`와 `contentMd`는 필수다.
- `sentenceEn`은 메모를 달 문장이고, `**` 같은 기호는 빼고 보낸다. 비우면 지문 전체에 단 메모다. 줄바꿈과 이어진 공백은 한 칸으로 바꾼다.
- 본문에 정말 있는 문장인지는 확인하지 않는다. 지금 있어도 나중에 본문을 고치면 없어질 수 있다.
- `contentMd`는 마크다운이다. 목록은 줄 앞의 공백으로 깊이를 정하므로 받은 그대로 저장한다.

응답은 지문의 `memos`에 들어가는 모양이다.

```json
{
  "id": 3,
  "sentenceEn": "I kept putting it off because work was crazy.",
  "contentMd": "**kept ~ing**: 그만두지 않고 계속 ~했다"
}
```

### `PUT /api/memos/{id}` → 200

```json
{ "contentMd": "**kept ~ing**: 그만두지 않고 계속 ~했다" }
```

내용만 고친다. 단 문장은 바꿀 수 없다. 응답은 `POST`와 같다.

### `DELETE /api/memos/{id}` → 204

## 태그

### `GET /api/tags` → 200

```json
{ "items": [{ "id": 3, "name": "피아노" }, { "id": 7, "name": "취미" }] }
```

- 지문 목록에서 골라 볼 태그다. 많이 붙은 것부터 주고, 같으면 먼저 만든 것부터 준다.
- 어느 지문에도 붙어 있지 않은 태그는 빠진다.
- 태그를 만들고 붙이고 떼는 것은 모두 지문을 저장할 때 한다.

## 표현

### 표현 상세 모양

상세, 저장, 수정이 모두 이 모양을 쓴다.

```json
{
  "id": 31,
  "type": "PHRASAL_VERB",
  "phrasalKind": "IDIOMATIC",
  "textEn": "put off",
  "meaningKo": "미루다",
  "sourceEn": "I kept **putting it off** because work was crazy.",
  "sourceKo": "일이 너무 바빠서 계속 미뤘어.",
  "script": { "id": 5, "title": "주말에 피아노 연습한 이야기" },
  "tags": [{ "id": 3, "name": "피아노" }, { "id": 7, "name": "취미" }],
  "examples": [
    { "id": 90, "en": "Stop **putting off** the dentist.", "ko": null }
  ],
  "importance": 3,
  "checkCount": 3,
  "level": 1,
  "nextReviewAt": "2026-12-28T15:00:00Z",
  "createdAt": "2026-12-28T06:46:20Z",
  "updatedAt": "2026-12-28T06:46:20Z"
}
```

- `script`는 지문 없이 저장했거나 지문을 지웠으면 `null`이다.
- `tags`는 `script`에 붙어 있는 태그다. 표현에는 태그를 따로 달지 않아서, 지문의 태그를 바꾸면 같이 바뀐다. `script`가 없으면 빈 배열이다.
- `examples`는 추가한 순서다.
- `**`는 문장 안에서 표현에 해당하는 부분이다. put off가 문장에서는 putting it off로 바뀌기 때문에 문장에 직접 표시해 둔다. `sourceEn`과 `examples[].en`에만 쓴다.

### `GET /api/expressions` → 200

| 쿼리 | 뜻 |
| --- | --- |
| `scriptId` | 이 지문의 표현만 (예문이 이 지문에서 온 것도 포함) |
| `withoutScript=true` | 연결된 지문이 하나도 없는 표현만. `scriptId`와 같이 쓰면 `400` |
| `types` | 종류. 여러 개는 `types=WORD,CHUNK`. 빼면 전부이고, `types=`처럼 비우면 하나도 오지 않는다 |
| `minCheck` | 별이 이 개수 이상인 것만 |
| `minImportance` | 중요도가 이 값 이상인 것만. `2`면 중요와 필수, `3`이면 필수만 |
| `cursor`, `limit` | 공통 규칙의 목록 |

`items`의 모양이다.

```json
{
  "id": 31,
  "type": "PHRASAL_VERB",
  "textEn": "put off",
  "meaningKo": "미루다",
  "importance": 3,
  "checkCount": 3,
  "script": { "id": 5, "title": "주말에 피아노 연습한 이야기" }
}
```

지문별로 묶인 단어장은 `GET /api/scripts`로 지문을 받은 뒤 `scriptId`를 넣어 하나씩 부른다.

### `POST /api/expressions` → 201 또는 200

지문에서 드래그한 표현과 직접 추가한 표현을 모두 이걸로 저장한다.

```json
{
  "type": "PHRASAL_VERB",
  "phrasalKind": null,
  "textEn": "put off",
  "meaningKo": "미루다",
  "importance": 3,
  "scriptId": 5,
  "sourceEn": "I kept **putting it off** because work was crazy.",
  "sourceKo": null,
  "examples": [{ "en": "Stop **putting off** the dentist.", "ko": null }]
}
```

- `type`, `textEn`, `meaningKo`는 필수다. `importance`를 빼면 `1`(보통)이다.
- `textEn` 안의 줄바꿈과 이어진 공백은 한 칸으로 바꾼다. 지문에서 두 줄에 걸쳐 드래그해도 같은 표현으로 알아본다.
- `sourceEn`이나 `examples` 중 하나에는 영어 문장이 있어야 한다.
- `scriptId`를 보내면 `sourceEn`도 필수다.

응답이다. 새로 만들면 `201`에 `merged: false`, 이미 있는 표현에 합쳤으면 `200`에 `merged: true`다.

```json
{ "merged": false, "expression": { "id": 31, "textEn": "put off" } }
```

`expression`은 위의 상세 모양 전체다.

**합치는 규칙**

1. 대소문자와 앞뒤 공백을 무시하고 `textEn`이 같으면 같은 표현이다.
2. 기존 뜻, 종류, 레벨, 별은 바꾸지 않는다. 중요도는 올리기만 한다. 이번에 더 높게 골랐으면 그 값으로 바뀌고, 같거나 낮으면 그대로다.
3. 기존 표현에 출처 문장이 없으면 새 `sourceEn`, `sourceKo`, `scriptId`를 출처로 채운다. 있으면 새 출처 문장을 예문에 추가하고, 그 예문을 `scriptId`의 지문에 연결한다.
4. 요청에 `examples`가 있으면 그것도 예문에 추가한다.
5. 같은 지문에서 이미 저장한 문장은 다시 추가하지 않는다. 지문 없이 직접 쓴 문장은 출처나 예문 어디에든 이미 있으면 추가하지 않는다. `**`를 빼고, 줄바꿈과 이어진 공백을 한 칸으로 보고 비교한다.
6. 지문을 지워서 연결이 끊긴 문장을 다시 저장하면, 추가하지 않고 그 문장을 이번 지문에 연결한다.
7. 다른 지문에도 똑같은 문장이 있어서 거기서 또 저장하면 이번 지문의 예문으로 추가한다. 추가하지 않으면 이번 지문에는 표시가 생기지 않아서 저장이 안 된 것처럼 보인다.
8. 예문이 이미 20개면 더 넣지 않는다.

그래서 지문 두 개에서 저장한 표현은 복습 기록 하나를 같이 쓰면서 두 지문에 모두 나온다. 표현 상세의 `script`는 처음 저장한 지문이다.

### `POST /api/expressions/bulk` → 200

지문의 볼드와 형광펜에서 찾은 표현처럼 여러 개를 한 번에 저장한다. `expressions`에는 `POST /api/expressions`의 요청과 같은 모양을 1개부터 100개까지 담는다.

```json
{
  "expressions": [
    {
      "type": "CHUNK",
      "textEn": "putting it off",
      "meaningKo": "계속 미루는",
      "scriptId": 5,
      "sourceEn": "I kept **putting it off** because work was crazy.",
      "sourceKo": "일이 너무 바빠서 계속 미뤘어."
    }
  ]
}
```

`items`에는 `POST /api/expressions`의 응답과 같은 모양이 보낸 순서대로 온다.

```json
{ "items": [{ "merged": false, "expression": { "id": 31, "textEn": "putting it off" } }] }
```

- 합치는 규칙도 하나씩 저장할 때와 같다. 같은 표현이 두 번 들어 있으면 앞의 것이 새로 만들고 뒤의 것은 거기에 합쳐진다.
- 하나라도 저장할 수 없으면 아무것도 저장하지 않는다. `fieldErrors`의 `field` 앞에는 몇 번째인지가 붙는다. 0부터 세어서 둘째 표현의 뜻이면 `expressions[1].meaningKo`다.

### `GET /api/expressions/{id}` → 200

### `PUT /api/expressions/{id}` → 200

```json
{
  "type": "PHRASAL_VERB",
  "phrasalKind": "IDIOMATIC",
  "textEn": "put off",
  "meaningKo": "미루다",
  "sourceEn": "I kept **putting it off** because work was crazy.",
  "sourceKo": "일이 너무 바빠서 계속 미뤘어.",
  "importance": 2,
  "checkCount": 2,
  "examples": [
    { "id": 90, "en": "Stop **putting off** the dentist.", "ko": null },
    { "id": null, "en": "Don't **put** it **off**.", "ko": null }
  ]
}
```

- `type`, `textEn`, `meaningKo`, `importance`, `checkCount`는 필수다. `textEn`은 저장할 때와 똑같이 공백을 정리한 뒤 중복을 검사한다.
- 출처 문장이 있던 표현은 `sourceEn`을 비울 수 없다(`400`). 고칠 수는 있다.
- 저장할 때와 같이 `sourceEn`이나 `examples` 중 하나에는 영어 문장이 있어야 한다.
- `examples`는 전체 목록이다. `id`가 있으면 수정, `null`이면 추가, 목록에서 빠진 예문은 삭제한다. 이 표현의 예문이 아닌 `id`를 보내면 `404`다.
- `checkCount`는 고친 뒤의 별 개수이고 0 이상이다. 늘리면 늘어난 만큼 별 체크 기록을 남기고, 줄이면 최근 별 체크 기록부터 지운다. 플래시카드에서 붙은 별은 줄여도 기록을 지우지 않는다. 지우면 지난 잔디가 바뀌기 때문이다.
- 레벨과 다음 복습일은 여기서 바꿀 수 없다.

### `DELETE /api/expressions/{id}` → 204

예문도 같이 지워진다. 복습 기록은 남는다.

### `POST /api/expressions/checks` → 200

단어장의 별 체크다. 고른 표현의 별을 하나씩 올린다.

```json
{ "expressionIds": [31, 32] }
```

```json
{ "items": [{ "id": 31, "checkCount": 4 }, { "id": 32, "checkCount": 1 }] }
```

- 하나라도 없거나 남의 것이면 `404`이고 아무것도 바꾸지 않는다.
- 같은 id를 두 번 넣어도 별은 하나만 오른다.
- 레벨, 다음 복습일, 잔디에는 영향이 없다.

## 복습

### `GET /api/reviews/counts` → 200

카드 고르기 화면의 장수다. `types`와 `minCheck`(기본 2)를 받는다.

```json
{ "today": 24, "all": 312, "marked": 41 }
```

`today`는 복습할 때가 된 것, `all`은 전체, `marked`는 별이 `minCheck`개 이상인 것이다. 지문으로 고른 장수는 지문 목록의 `expressionCount`로 짐작할 수 있어서 넣지 않았다.

### `GET /api/reviews/cards` → 200

| 쿼리 | 뜻 |
| --- | --- |
| `pool` | 필수. `TODAY` 복습할 때가 된 것, `ALL` 전체, `SCRIPT` 고른 지문, `MARKED` 별이 많은 것 |
| `scriptIds` | `SCRIPT`일 때 필수. 예: `scriptIds=5,8` |
| `minCheck` | `MARKED`일 때 별 개수. 기본 2 |
| `types` | 카드에 넣을 종류. 빼면 전부이고, `types=`처럼 비우면 하나도 오지 않는다 |

```json
{
  "items": [
    {
      "id": 31,
      "type": "PHRASAL_VERB",
      "textEn": "put off",
      "meaningKo": "미루다",
      "sentenceEn": "I kept **putting it off** because work was crazy.",
      "sentenceKo": null,
      "script": { "id": 5, "title": "주말에 피아노 연습한 이야기" }
    }
  ]
}
```

- 서버가 섞어서 한 번에 준다. 쪽을 나누지 않고 최대 500장이다. 500장이 넘으면 그중 아무거나 500장을 고른다.
- `TODAY`는 중요도가 높은 것부터 준다. 중요도가 같은 것끼리만 섞는다. 도중에 그만둬도 중요한 것은 이미 본 뒤다.
- `sentenceEn`과 `sentenceKo`는 출처 문장이고, 출처가 없으면 첫 번째 예문이다. `script`는 표현 상세와 같이 처음 저장한 지문이고, 없으면 `null`이다.
- 부를 때마다 순서가 달라진다. 카드를 넘기는 도중에 다시 부르면 순서가 바뀌므로 프론트는 시작할 때 한 번만 부른다.

### `POST /api/reviews` → 200

카드 한 장을 넘길 때마다 부른다. 중간에 그만둬도 넘긴 카드까지는 저장된다.

```json
{ "expressionId": 31, "result": "KNOWN" }
```

```json
{ "expressionId": 31, "level": 2, "nextReviewAt": "2026-12-30T15:00:00Z", "checkCount": 3 }
```

| 결과 | 레벨 | 별 | 다음 복습 |
| --- | --- | --- | --- |
| `KNOWN`, 복습할 때가 된 카드 | +1 (최대 5) | 그대로 | 새 레벨의 간격 뒤 |
| `KNOWN`, 아직 때가 안 된 카드 | 그대로 | 그대로 | 그대로 |
| `PASS` | 그대로 | 그대로 | 내일 |
| `UNKNOWN` | 1로 | +1 | 레벨 1의 간격 뒤 (내일) |

| 레벨 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| 간격 | 1일 | 3일 | 7일 | 14일 | 30일 |

- 다음 복습일은 그날 한국 시간 0시다. 밤에 외운 카드도 다음 날 아침부터 나온다.
- 어느 `pool`에서 넘겼든 규칙은 같고, 모두 잔디에 남는다.
- 때가 안 된 카드는 맞혀도 레벨을 올리지 않는다. 올리면 지문 하나를 하루에 네 번 돌리는 것만으로 레벨 5가 되어 한 달 동안 나오지 않는다.

## 홈

### `GET /api/home` → 200

홈 화면에 필요한 것을 한 번에 준다.

```json
{
  "dailyReviews": [{ "date": "2026-11-03", "count": 0 }, { "date": "2026-11-04", "count": 24 }],
  "sentences": [{ "id": 40, "textEn": "It all came back to me.", "meaningKo": "다 기억났어." }],
  "expressions": [{ "id": 31, "textEn": "put off", "meaningKo": "미루다" }],
  "scripts": [{ "id": 5, "title": "주말에 피아노 연습한 이야기", "emoji": "🎹" }]
}
```

- `dailyReviews`는 잔디다. 오늘까지 56일(8주)을 날짜순으로 빠짐없이 준다. `date`는 한국 날짜이고, `count`는 그날 플래시카드를 넘긴 횟수다. 별 체크는 세지 않는다.
- `sentences`는 오늘의 문장이고 `expressions`는 오늘의 표현(문장이 아닌 것)이다. 각각 3개까지 아무거나 골라 준다. 하루 동안은 몇 번을 불러도 같은 것이 오고, 날이 바뀌면 다시 고른다.
- `scripts`는 최근에 본 지문 3개다. 만들고 아직 열지 않은 지문은 만든 때를 본 때로 친다.
- 오늘 복습할 장수는 여기 넣지 않았다. 카드 고르기 화면과 숫자가 같아야 해서 `GET /api/reviews/counts`를 같이 부른다.

## 나중에 추가할 것

검색, 지문 없이 저장한 표현에 태그 달기. 마지막 것은 테이블(`expression_tag`)만 있다. 필드나 URL을 더하는 것은 지금 약속을 깨지 않는다.
