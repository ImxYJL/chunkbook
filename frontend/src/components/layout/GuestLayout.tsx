import { Navigate, Outlet } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';
import { useMe } from '@/queries/authQueries';

/** 로그인하기 전에 보는 화면의 틀. 이미 로그인했으면 홈으로 보낸다. */
export const GuestLayout = () => {
  const { data: me } = useMe();

  if (me === undefined) return null;
  if (me) return <Navigate to={PAGE_PATH.home} replace />;

  return (
    <main className="mx-auto max-w-[390px] px-6 pt-32 pb-10">
      <h1 className="mb-10 text-[34px] leading-tight tracking-[-0.04em]">
        <b className="font-extrabold">chunk</b>book
      </h1>
      <Outlet />
    </main>
  );
};
