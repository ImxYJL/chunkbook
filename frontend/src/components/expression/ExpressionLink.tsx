import { Link, type LinkProps } from 'react-router';
import { useExpressionPanel } from '@/hooks/useExpressionPanel';

type ExpressionLinkProps = Omit<LinkProps, 'to' | 'id'> & {
  id: number;
};

/** 누르면 표현 상세가 열리는 링크. 지금 열려 있는 표현이면 aria-current가 붙는다. */
export const ExpressionLink = ({ id, ...props }: ExpressionLinkProps) => {
  const { expressionId, getLinkProps } = useExpressionPanel();

  return (
    <Link
      {...getLinkProps(id)}
      aria-current={id === expressionId || undefined}
      {...props}
    />
  );
};
