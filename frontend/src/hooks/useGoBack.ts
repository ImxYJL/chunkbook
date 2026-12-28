import { useLocation, useNavigate } from 'react-router';

/** 바로 앞 화면으로 돌아간다. 주소로 바로 들어와서 앞 화면이 없으면 fallback으로 간다. */
export const useGoBack = (fallback: string) => {
  const navigate = useNavigate();
  const { state } = useLocation();

  return () => {
    // 표현 패널이 열려 있으면 패널을 열면서 쌓인 기록도 같이 건너뛴다(useExpressionPanel).
    const steps = state?.pageKey ? 2 : 1;
    // idx는 React Router가 history에 적어 두는, 이 앱에서 몇 번째로 연 화면인지다.
    const hasPrevious = window.history.state?.idx >= steps;

    if (hasPrevious) navigate(-steps);
    else navigate(fallback, { replace: true });
  };
};
