import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';
import { cn } from '@/lib/cn';
import type { Script } from '@/types/script';
import { findExpressions } from '@/utils/findExpressions';

type FoundExpressionsLinkProps = {
  script: Script;
  className?: string;
};

/** 볼드나 형광펜으로 표시하고 아직 저장하지 않은 표현으로 가는 링크. 없으면 보이지 않는다. */
export const FoundExpressionsLink = ({
  script,
  className,
}: FoundExpressionsLinkProps) => {
  const foundCount = findExpressions(script).length;

  if (foundCount === 0) return null;

  return (
    <Link
      to={PAGE_PATH.script.foundExpressions(script.id)}
      className={cn('flex items-center gap-1', className)}
    >
      저장하지 않은 표현
      <span className="ml-auto text-sm font-normal text-muted">{foundCount}개</span>
      <ChevronRight className="size-4 text-muted" />
    </Link>
  );
};
