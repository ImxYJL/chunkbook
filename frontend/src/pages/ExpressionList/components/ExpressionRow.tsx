import { useState } from 'react';
import { CheckMarks } from '@/components/expression/CheckMarks';
import { ExpressionLink } from '@/components/expression/ExpressionLink';
import { DEFAULT_IMPORTANCE, IMPORTANCE_LABEL } from '@/constants/expression';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { cn } from '@/lib/cn';
import type { ExpressionItem } from '@/types/expression';

const ROW_STYLES =
  'flex min-h-16 items-center gap-3.5 py-2.5 lg:-mx-3 lg:min-h-14 lg:rounded-field lg:px-3 lg:hover:bg-hover';

/** 단어장을 보는 방법. 모든 줄에 똑같이 적용된다. */
export type RowOptions = {
  /** 가린 쪽. 누르면 그 줄만 보인다. */
  hiddenSide: 'en' | 'ko' | null;
  isKoFirst: boolean;
  /** 별 체크로 고른 표현. 별 체크를 하는 중이 아니면 null. */
  checkedIds: number[] | null;
  onCheck: (id: number) => void;
};

type ExpressionRowProps = RowOptions & {
  expression: ExpressionItem;
};

export const ExpressionRow = ({
  expression: { id, textEn, meaningKo, importance, checkCount },
  hiddenSide,
  isKoFirst,
  checkedIds,
  onCheck,
}: ExpressionRowProps) => {
  const isDesktop = useIsDesktop();
  const [isRevealed, setIsRevealed] = useState(false);

  const getHiddenStyles = (side: 'en' | 'ko') =>
    hiddenSide === side &&
    !isRevealed &&
    'rounded-[3px] bg-foreground/12 text-transparent select-none';

  const content = (
    <>
      <span className="grid min-w-0 flex-1 grid-cols-1 gap-x-4 gap-y-[3px] lg:grid-cols-2 lg:items-center">
        <span className="text-[17px] leading-[1.3] font-semibold">
          <span className={cn(getHiddenStyles('en'))}>{textEn}</span>{' '}
          {importance > DEFAULT_IMPORTANCE && (
            <span className="ml-1 text-[13px] font-normal text-muted">
              {IMPORTANCE_LABEL[importance]}
            </span>
          )}
        </span>
        <span
          className={cn(
            'text-sm leading-[1.4] text-muted lg:text-base',
            isKoFirst && 'order-first',
          )}
        >
          <span className={cn(getHiddenStyles('ko'))}>{meaningKo}</span>
        </span>
      </span>
      <span className="text-[15px] lg:w-21 lg:text-right">
        {checkCount > 0 && <CheckMarks count={checkCount} />}
      </span>
    </>
  );

  if (checkedIds) {
    return (
      <label className={cn(ROW_STYLES, 'cursor-pointer')}>
        <input
          type="checkbox"
          checked={checkedIds.includes(id)}
          onChange={() => onCheck(id)}
          className="size-5 shrink-0 accent-accent"
        />
        {content}
      </label>
    );
  }

  return (
    <ExpressionLink
      id={id}
      onClick={(event) => {
        if (!hiddenSide) return;
        setIsRevealed(!isRevealed);
        // 모바일에서는 상세 창이 목록을 가린다. 가리고 외우는 동안에는 열지 않는다.
        if (!isDesktop) event.preventDefault();
      }}
      className={cn(ROW_STYLES, 'lg:aria-[current=true]:bg-selected')}
    >
      {content}
    </ExpressionLink>
  );
};
