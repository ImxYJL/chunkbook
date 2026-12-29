import { ExpressionLink } from '@/components/expression/ExpressionLink';
import type { Script } from '@/types/script';
import { FoundExpressionsLink } from './FoundExpressionsLink';

type ScriptExpressionListProps = {
  script: Script;
};

/** PC에서 본문 오른쪽에 보이는 이 지문의 표현. */
export const ScriptExpressionList = ({ script }: ScriptExpressionListProps) => (
  <section>
    <header className="mb-2 flex min-h-11 items-center justify-between">
      <h2 className="text-[17px] font-bold">이 지문의 표현</h2>
      <span className="text-sm text-muted">{script.expressions.length}</span>
    </header>
    <FoundExpressionsLink script={script} className="min-h-11 text-[15px]" />
    {script.expressions.length === 0 && (
      <p className="text-[15px] text-muted">본문에서 글자를 골라 저장해 보세요.</p>
    )}
    <ul className="-mx-3">
      {script.expressions.map(({ id, textEn, meaningKo }) => (
        <li key={id}>
          <ExpressionLink
            id={id}
            className="flex flex-col gap-[3px] rounded-field px-3 py-2.5 hover:bg-hover"
          >
            <span className="leading-[1.35] font-semibold">{textEn}</span>
            <span className="text-sm text-muted">{meaningKo}</span>
          </ExpressionLink>
        </li>
      ))}
    </ul>
  </section>
);
