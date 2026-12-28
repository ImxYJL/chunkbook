import { cn } from '@/lib/cn';

const MAX_MARKS = 4;

type CheckMarksProps = {
  count: number;
  className?: string;
};

/** 별 개수. 네 개까지는 그대로 늘어놓고, 더 많으면 숫자로 보여 준다. */
export const CheckMarks = ({ count, className }: CheckMarksProps) => (
  <span className={cn('whitespace-nowrap', className)}>
    <span className="sr-only">모르겠다 {count}번</span>
    <span aria-hidden>{count > MAX_MARKS ? `⭐ ${count}` : '⭐'.repeat(count)}</span>
  </span>
);
