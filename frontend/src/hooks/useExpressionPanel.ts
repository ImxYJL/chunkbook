import { useLocation, useNavigate } from 'react-router';
import type { CreateExpressionReq } from '@/apis/expressionApi';

/** 주소와 함께 브라우저 기록(history.state)에 남기는 값 */
type PanelState = {
  /** 새로 저장할 표현의 처음 값. 있으면 저장 폼이 열린다. */
  draft?: CreateExpressionReq;
  /** 패널을 열기 전 화면의 location.key. 닫으면 그 화면으로 돌아간다. */
  pageKey?: string;
};

/**
 * 표현 패널(PC의 오른쪽 칸, 모바일의 창)에 무엇을 보여 줄지 정한다.
 *
 * 보고 있는 표현은 주소의 ?expr=31에, 새로 저장할 표현은 기록에 둔다. 둘 다 기록에 쌓이므로
 * 휴대폰에서 뒤로 가기를 하면 화면을 떠나지 않고 패널만 닫힌다.
 */
export const useExpressionPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as PanelState | null;

  const searchParams = new URLSearchParams(location.search);
  const expressionId = Number(searchParams.get('expr')) || null;
  const draft = state?.draft ?? null;
  const isOpen = expressionId !== null || draft !== null;

  const getSearch = (id: number | null) => {
    if (id === null) searchParams.delete('expr');
    else searchParams.set('expr', String(id));
    return searchParams.toString();
  };

  // 열려 있을 때 다른 것을 열면 기록을 더하지 않고 바꾼다. 몇 개를 보든 뒤로 가기 한 번에 닫힌다.
  const openOptions = {
    replace: isOpen,
    preventScrollReset: true,
  };
  const pageKey = isOpen ? state?.pageKey : location.key;

  /** 표현 상세를 여는 <Link>의 props */
  const getLinkProps = (id: number) => ({
    ...openOptions,
    to: { search: getSearch(id) },
    state: { pageKey } satisfies PanelState,
  });

  const openExpression = (id: number) => {
    const { to, ...options } = getLinkProps(id);
    navigate(to, options);
  };

  const openDraft = (newDraft: CreateExpressionReq) =>
    navigate(
      { search: getSearch(null) },
      {
        ...openOptions,
        state: { draft: newDraft, pageKey } satisfies PanelState,
      },
    );

  const closePanel = () => {
    if (state?.pageKey) navigate(-1);
    // 링크로 바로 들어와서 뒤에 화면이 없다. 이 자리에서 패널만 닫는다.
    else
      navigate(
        { search: getSearch(null) },
        { replace: true, preventScrollReset: true },
      );
  };

  return {
    expressionId,
    draft,
    getLinkProps,
    openExpression,
    openDraft,
    closePanel,
  };
};
