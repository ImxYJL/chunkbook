import type { ExpressionFilter } from '@/apis/expressionApi';
import { MoreButton } from '@/components/common/MoreButton';
import { useExpressions } from '@/queries/expressionQueries';
import { ExpressionRow, type RowOptions } from './ExpressionRow';

type ExpressionSectionProps = RowOptions & {
  title: string;
  filter: ExpressionFilter;
};

/** 단어장에서 지문 하나의 표현. 고른 종류의 표현이 없으면 제목도 보이지 않는다. */
export const ExpressionSection = ({
  title,
  filter,
  ...rowOptions
}: ExpressionSectionProps) => {
  const query = useExpressions(filter);
  const expressions = query.data;

  if (!expressions?.length) return null;

  return (
    <section className="pb-7">
      <header className="flex items-baseline justify-between gap-4 pb-2.5">
        <h2 className="min-w-0 text-[17px] font-bold">{title}</h2>
        <span className="text-sm text-muted">
          {expressions.length}
          {query.hasNextPage && '+'}
        </span>
      </header>
      <ul>
        {expressions.map((expression) => (
          // 가리는 쪽을 바꾸면 줄을 새로 그려서, 눌러서 보던 것도 다시 가린다
          <li
            key={`${expression.id}-${rowOptions.hiddenSide}`}
            className="border-t border-border"
          >
            <ExpressionRow expression={expression} {...rowOptions} />
          </li>
        ))}
      </ul>
      <MoreButton query={query} />
    </section>
  );
};
