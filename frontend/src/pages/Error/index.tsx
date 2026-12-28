import { useRouteError } from 'react-router';
import { Button } from '@/components/common/Button';
import { getErrorMessage } from '@/utils/error';

/** 화면을 그리다가 에러가 났을 때 나온다. 조회 API가 실패했을 때도 여기로 온다. */
export const ErrorPage = () => {
  const error = useRouteError();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 pb-28">
      <p>{getErrorMessage(error)}</p>
      <Button onClick={() => window.location.reload()}>다시 시도</Button>
    </main>
  );
};
