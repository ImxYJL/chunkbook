import { useRouteError } from 'react-router';
import { Button } from '@/components/common/Button';
import { NotFoundPage } from '@/pages/NotFound';
import { getErrorMessage, isTemporaryError } from '@/utils/error';

/** 화면을 그리다가 에러가 났을 때 나온다. 조회 API가 실패했을 때도 여기로 온다. */
export const ErrorPage = () => {
  const error = useRouteError();

  // 지운 지문처럼 없는 것을 불렀다. 다시 시도해도 같다.
  if (!isTemporaryError(error)) return <NotFoundPage />;

  return (
    <main className="flex flex-col items-center gap-6 px-6 pt-[32dvh]">
      <p>{getErrorMessage(error)}</p>
      <Button onClick={() => window.location.reload()}>다시 시도</Button>
    </main>
  );
};
