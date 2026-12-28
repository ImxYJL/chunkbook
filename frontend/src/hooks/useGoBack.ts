import { useNavigate } from 'react-router';

/** 바로 앞 화면으로 돌아간다. 주소로 바로 들어와서 앞 화면이 없으면 fallback으로 간다. */
export const useGoBack = (fallback: string) => {
  const navigate = useNavigate();

  return () => {
    // idx는 React Router가 history에 적어 두는, 이 앱에서 몇 번째로 연 화면인지다.
    const hasPrevious = window.history.state?.idx > 0;

    if (hasPrevious) navigate(-1);
    else navigate(fallback, { replace: true });
  };
};
