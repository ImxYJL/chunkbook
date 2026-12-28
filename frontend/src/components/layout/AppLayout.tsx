import { Navigate, Outlet } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';
import { useMe } from '@/queries/authQueries';

/** 로그인해야 볼 수 있는 화면의 틀. 로그인하지 않았으면 로그인 화면으로 보낸다. */
export const AppLayout = () => {
  const { data: me } = useMe();

  if (me === undefined) return null;
  if (me === null) return <Navigate to={PAGE_PATH.login} replace />;

  return <Outlet />;
};
