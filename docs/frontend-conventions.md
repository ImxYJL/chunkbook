# 프론트 코드 규칙

버전과 Git 규칙은 `conventions.md`에 있다.

## 폴더 구조

```
src/
├── types/          # 도메인 타입 (Script, Expression)
├── apis/           # API 요청 함수 + Req/Res 타입
│   ├── scriptApi.ts
│   └── expressionApi.ts
├── queries/        # TanStack Query 훅. 도메인마다 파일 하나
│   ├── queryKeys.ts
│   ├── scriptQueries.ts
│   └── expressionQueries.ts
├── pages/          # 페이지. 그 페이지만 쓰는 컴포넌트와 훅은 안에 둔다
│   └── ScriptDetail/
│       ├── components/
│       ├── hooks/
│       └── index.tsx
├── components/
│   ├── common/     # Button, ConfirmDialog처럼 도메인을 모르는 UI
│   ├── layout/     # 내비게이션, 페이지 틀
│   ├── script/     # 여러 페이지가 쓰는 도메인 UI (지문 이모지, 태그 등)
│   └── expression/ # 표현 상세, 저장하고 고치는 폼, 별 등
├── hooks/          # 여러 곳에서 쓰는 훅
├── store/          # zustand. 토스트처럼 여러 화면이 같이 쓰는 화면 상태
├── constants/      # 여러 파일이 쓰는 상수
├── utils/          # 순수 함수
├── lib/            # axios 인스턴스, queryClient, cn
└── router.ts       # 주소와 페이지 연결
```

- 의존 방향은 `pages → components → queries → apis → types`다. `components/`는 `pages/`를 import하지 않는다. 페이지 컴포넌트를 다른 곳에서도 쓰게 되면 `components/`로 옮긴다.
- 컴포넌트는 `apis/`를 직접 부르지 않고 `queries/`의 훅을 쓴다.

## 페이지 틀

`router.ts`에서 페이지마다 틀을 고른다.

- `NavLayout`: 메뉴가 항상 보인다. 모바일에서는 아래, PC에서는 왼쪽이다.
- `FocusLayout`: 글쓰기처럼 한 가지 일에 집중하는 화면. 모바일에서는 메뉴를 숨겨 화면을 넓게 쓴다.
- 플래시카드(`CardPlay`)는 메뉴 없이 화면 전체를 쓰므로 틀 없이 `AppLayout` 바로 아래에 둔다.
- 모두 `AppLayout` 안에 있어서 로그인해야 볼 수 있다.

## 표현 패널

표현을 보고, 저장하고, 고치는 자리다. PC에서는 페이지의 오른쪽 칸이고 모바일에서는 아래에서 올라오는 창이다. 지문, 단어장, 홈이 같이 쓴다.

- 페이지는 `<ExpressionPanel>`을 놓기만 한다. 안에 넣은 것은 PC에서 아무 표현도 열지 않았을 때 그 자리에 보인다.
- 상세는 `<ExpressionLink id={31}>`로 열고, 새로 저장할 표현은 `useExpressionPanel`의 `openDraft(처음 값)`으로 연다.
- 홈은 PC에서 오른쪽 칸이 없다. 그래서 `<ExpressionPanel />`을 모바일에서만 놓고, PC에서 표현을 누르면 그 표현이 열린 단어장(`PAGE_PATH.expression.detail(31)`)으로 보낸다.
- 무엇이 열려 있는지는 `useState`가 아니라 주소(`?expr=31`)와 브라우저 기록에 있다. 뒤로 가기를 하면 페이지는 그대로 있고 패널만 닫힌다. 이유는 `decisions/frontend.md`에 있다.

## 어디에 둘지

처음에는 쓰는 파일 안에 두고, **다른 파일에서도 필요해지면** 옮긴다.

- **상수:** 한 파일만 쓰면 그 파일 맨 위에 둔다(`TOAST_TIMER`, `BUTTON_VARIANT`). URL은 처음부터 `constants/paths.ts`의 `PAGE_PATH`, `API_ENDPOINT`에 모은다.
- **유틸:** React를 모르는 순수 함수만 둔다. 한 컴포넌트만 쓰는 함수는 그 파일의 컴포넌트 밖에 둔다.
- **훅:** 상태나 effect가 다른 로직과 얽혀 컴포넌트를 읽기 어려울 때 뺀다. 줄 수를 줄이려고 빼지 않는다.
- 훅 안의 로직이 복잡하면 React를 모르는 함수로 한 번 더 빼고, 훅은 상태와 생명주기만 연결한다.

## 상태

- 서버 데이터는 TanStack Query에만 둔다. `useState`나 zustand로 복사하지 않는다. 수정 폼의 초깃값은 예외다.
- 폼과 토글은 `useState`, 주소로 공유할 상태(`?expr=31`, `?tagId=3`)는 URL, 여러 화면이 같이 쓰는 화면 상태만 zustand에 둔다.
- 앞 화면에서 고른 것을 다음 화면이 이어서 쓰면 URL에 둔다. 카드 고르기에서 고른 것이 그렇다(`useCardOptions`).

## TanStack Query

- **파일은 도메인별로 합치고, 훅은 하는 일마다 나눈다.** 조회와 변경을 한 파일에 두면 무엇이 무엇을 무효화하는지 같이 보인다. 여러 mutation을 한 훅으로 묶어 돌려주지는 않는다.
- 쿼리 키는 `queryKeys.ts`에 모은다. 표현을 저장하면 지문 상세와 카드 장수도 바뀌어서 다른 도메인의 키도 자주 쓴다.
- 훅의 `onSuccess`에는 캐시 갱신처럼 **어디서 불러도 필요한 일**만 둔다. 페이지 이동, 모달 닫기, 성공 토스트는 부르는 컴포넌트에서 `mutate(값, { onSuccess })`로 한다.
- 실패 토스트는 `queryClient`의 `MutationCache`에서 한 번만 처리한다. 폼처럼 에러를 화면에 직접 보여 줄 때는 훅에 `meta: { showsOwnError: true }`를 넣어 토스트를 끈다.
- 인터넷이 끊긴 채로 저장을 누르면 바로 실패를 알린다. 라이브러리의 기본값은 다시 이어질 때까지 조용히 기다리는 것이라, 버튼이 눌리지 않은 것처럼 보인다(`queryClient`의 `networkMode`).
- `staleTime`은 `queryClient` 기본값을 쓰고, 다른 값이 필요하면 이유를 적는다.
- 다른 창에 갔다가 돌아오면 오래된 데이터를 다시 받는다. 라이브러리의 기본값이고, PC와 폰을 오가며 쓰기에 맞다. 글쓰기나 플래시카드처럼 도중에 바뀌면 안 되는 화면은 `staleTime: 'static'`으로 끈다. `Infinity`와 달리 무효화해도 다시 받지 않는다.
- 목록은 `useInfiniteQuery`로 받고 `select`에서 배열 하나로 펼친다. 화면은 몇 쪽인지 몰라도 된다.
- 훅의 `onSuccess`에서 `invalidateQueries`의 promise를 돌려주면 다시 받을 때까지 저장 중으로 남는다. 폼이 닫혔는데 뒤의 목록이 예전 그대로인 순간이 없어야 할 때 쓴다(`expressionQueries.ts`의 `refreshLists`).

```ts
// queries/scriptQueries.ts
export const useScript = (id: number) =>
  useQuery({
    queryKey: SCRIPT_QUERY_KEY.detail(id),
    queryFn: () => getScriptApi(id),
  });

export const useDeleteScript = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteScriptApi,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: SCRIPT_QUERY_KEY.detail(id) });
      queryClient.invalidateQueries({ queryKey: SCRIPT_QUERY_KEY.lists });
      queryClient.invalidateQueries({ queryKey: TAG_QUERY_KEY.all });
      queryClient.invalidateQueries({ queryKey: EXPRESSION_QUERY_KEY.all });
    },
  });
};
```

## 로그인 상태

- 지금 로그인한 유저는 `useMe` 하나로만 안다. `undefined`는 아직 모름, `null`은 로그인하지 않음이다.
- 로그인해야 볼 수 있는 페이지는 `router.ts`에서 `AppLayout` 안에, 로그인하기 전의 페이지는 `GuestLayout` 안에 둔다. 두 틀이 `useMe`를 보고 있다가 알맞은 화면으로 보내므로, 페이지마다 로그인했는지 확인하지 않는다.
- 유저가 바뀌면(로그인, 로그아웃) 앞 사람의 데이터가 보이지 않게 캐시를 비운다. `authQueries.ts`가 한다.
- 보다가 로그인이 풀리면 `queryClient`가 `me`를 `null`로 바꾸고, `AppLayout`이 로그인 화면으로 보낸다. **저장하다가** 풀리면 이동하지 않고 문구만 보여 준다. 쓰던 글이 사라지면 안 되기 때문이다.

## 폼과 에러

- 입력 검사는 서버가 한다. 화면은 서버가 준 문구를 그대로 보여 준다. 길이 제한 같은 규칙을 양쪽에 두면 한쪽만 고치기 쉽다.
- 어느 칸이 틀렸는지 아는 에러(`fieldErrors`)는 `TextField` 아래에, 나머지는 `FormError`로 버튼 위에 보여 준다. 다시 입력하기 시작하면 지운다.
- 조회가 실패했는데 보여 줄 데이터가 없으면 `ErrorPage`로 바뀐다. 페이지마다 에러 화면을 만들지 않는다. 이미 보여 주던 데이터가 있으면 화면은 두고 토스트로만 알린다.

## 쓰던 글을 잃지 않기

긴 글을 쓰는 화면은 아래를 지킨다. `ScriptEditor`가 예시다.

- 편집은 캐시가 아니라 새로 받은 글에서 시작한다(`useScriptForEdit`). 다른 기기에서 고친 내용을 예전 글로 덮어쓰지 않게 한다.
- 고친 것이 있으면 나가기 전에 묻는다(`useLeaveGuard`, `LeaveDialog`).
- 저장을 누르면 화면이 바뀔 때까지 `<fieldset disabled>`로 폼을 막는다. 두 번 눌러도 한 번만 저장된다. 실패하면 풀리고 글은 그대로 남는다.

본문에서 찾은 표현에 뜻을 적는 화면(`FoundExpressions`)은 뒤의 둘을 지킨다. 뜻을 열 개 넘게 적다가 잘못 나갈 수 있어서다. 이미 있는 글을 고치는 화면이 아니라서 첫째는 필요 없다.

지문에 다는 메모(`useDraftMemo`)도 뒤의 둘을 지킨다. 쓰면서 본문의 표현을 눌러 볼 수 있어야 하므로, `useLeaveGuard`는 표현 패널을 여닫는 것처럼 같은 화면에 남는 이동은 막지 않는다.

표현 폼은 칸이 몇 개뿐이라 나가기 전에 묻지 않는다. 나머지 둘은 똑같이 지킨다(`ExpressionView`, `ExpressionForm`).

## TypeScript

- `interface`보다 `type`을 쓴다. 확장이나 선언 병합이 꼭 필요할 때만 `interface`를 쓴다.
- `any` 대신 `unknown`을 쓰고 타입을 좁힌다.
- 정해진 값은 `as const` 객체로 두고 타입은 거기서 뽑는다: `keyof typeof BUTTON_VARIANT`.

## 이름

- 변수, 함수, 객체 키는 camelCase. 모듈 최상단의 고정 상수는 UPPER_SNAKE_CASE.
- 배열은 `-s`(`scripts`), 배열을 그리는 컴포넌트는 `-List`(`ScriptList`).
- `id`, `url`처럼 누구나 아는 것 말고는 줄여 쓰지 않는다. API 타입 접미사 `Req`, `Res`는 예외다(`GetScriptsRes`).
- 배열 아이템 타입은 따로 구분할 때만 `-Item`을 붙인다. 이미 있는 타입으로 되면 새로 만들지 않는다.
- boolean은 `is`, `has`로 시작한다. `disabled`, `checked`, `loading`처럼 HTML이나 React에서 쓰는 이름은 그대로 쓴다.
- props로 받는 함수는 `onX`, 컴포넌트 안의 핸들러는 `handleX`. props 타입은 `ScriptListProps`처럼 컴포넌트 이름을 붙인다.
- API 함수는 `getScriptApi`처럼 `Api`로 끝낸다.

## React

- 컴포넌트와 유틸은 화살표 함수로 쓰고, 컴포넌트는 named export로 내보낸다. `const`가 기본이고 재할당할 때만 `let`을 쓴다.
- `useCallback`, `useMemo`는 비싼 계산, 다른 훅의 의존성, `React.memo` 컴포넌트의 props일 때만 쓴다.

## 스타일

- Tailwind를 쓰고, 조건부 클래스는 `cn`으로 합친다. variant는 `BUTTON_VARIANT`처럼 객체로 둔다.
- 색은 `index.css`의 `@theme`에 있는 것만 쓴다. Tailwind의 기본 색은 꺼 두었다.
- 모바일이 기본이고, PC(1024px 이상)에서 달라지는 것만 `lg:`로 쓴다. 모양이 아니라 태그나 동작이 달라질 때만 `useIsDesktop`을 쓴다.
- 이동은 `Link`, 동작은 `Button`이다. 버튼처럼 보이는 링크는 `<Link className={getButtonStyles('icon')}>`로 쓴다.
- 아이콘은 `lucide-react`를 쓴다. 글자 없이 아이콘만 있으면 `aria-label`을 붙인다.

## 테스트

- 규칙이 많은 순수 함수만 Vitest로 테스트하고, 테스트 파일은 바로 옆에 둔다(`markdown.test.ts`). 기대값은 `test-checklist.md`에서 가져온다: `npm test`.
- 화면 테스트는 아직 넣지 않았다. 화면이 자주 바뀌는 동안에는 테스트를 고치는 일이 더 크다. 바꾼 화면은 브라우저로 직접 확인한다.

## 자동으로 맞춰지는 것

- 줄바꿈, 따옴표, Tailwind 클래스 순서는 Prettier가 맞춘다: `npm run format`.
- `interface`와 `any`, default export, `function` 선언은 oxlint가 막는다: `npm run lint`.

## 주석

- 코드만 봐서는 알 수 없는 이유, 복잡한 알고리즘, 여러 단계 작업에만 단다. 코드를 그대로 설명하지 않는다.
