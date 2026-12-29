import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type ChipProps = {
  /** 배경색과 글자색 */
  className: string;
  children: ReactNode;
};

/** 종류나 태그를 보여 주는 작은 이름표. */
export const Chip = ({ className, children }: ChipProps) => (
  <span
    className={cn(
      'block truncate rounded-full px-2.5 text-[13px] leading-[26px] font-medium',
      className,
    )}
  >
    {children}
  </span>
);
