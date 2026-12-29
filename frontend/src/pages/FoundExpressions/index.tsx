import { useParams } from 'react-router';
import { useScript } from '@/queries/scriptQueries';
import { FoundExpressionForm } from './components/FoundExpressionForm';

/** 본문의 볼드와 형광펜에서 찾은 표현에 뜻을 적어 한꺼번에 저장하는 화면. */
export const FoundExpressionsPage = () => {
  const { data: script } = useScript(Number(useParams().id));

  return script && <FoundExpressionForm script={script} />;
};
