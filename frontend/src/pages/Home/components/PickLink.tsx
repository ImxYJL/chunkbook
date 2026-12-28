import { Link, type LinkProps } from 'react-router';
import { ExpressionLink } from '@/components/expression/ExpressionLink';
import { PAGE_PATH } from '@/constants/paths';
import { useIsDesktop } from '@/hooks/useIsDesktop';

type PickLinkProps = Omit<LinkProps, 'to' | 'id'> & {
  id: number;
};

/** 오늘의 문장과 표현. 모바일에서는 홈 위에 상세가 뜨고, PC에서는 상세 칸이 있는 단어장으로 간다. */
export const PickLink = ({ id, ...props }: PickLinkProps) => {
  const isDesktop = useIsDesktop();

  return isDesktop ? (
    <Link to={PAGE_PATH.expression.detail(id)} {...props} />
  ) : (
    <ExpressionLink id={id} {...props} />
  );
};
