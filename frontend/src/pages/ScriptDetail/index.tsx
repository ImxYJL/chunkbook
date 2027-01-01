import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Button } from '@/components/common/Button';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { ExpressionPanel } from '@/components/expression/ExpressionPanel';
import { PAGE_PATH } from '@/constants/paths';
import { useGoBack } from '@/hooks/useGoBack';
import { useScript } from '@/queries/scriptQueries';
import { FoundExpressionsLink } from './components/FoundExpressionsLink';
import { ScriptContent } from './components/ScriptContent';
import { ScriptExpressionList } from './components/ScriptExpressionList';

export const ScriptDetailPage = () => {
  const id = Number(useParams().id);
  const { data: script } = useScript(id);
  const goBack = useGoBack(PAGE_PATH.script.list);

  return (
    <div className="lg:flex">
      <main className="mx-auto w-full max-w-[688px] min-w-0 px-6 pb-16 lg:pt-7">
        <header className="-mx-[11px] flex h-14 items-center justify-between lg:h-11">
          <Button variant="icon" aria-label="뒤로" onClick={goBack}>
            <ChevronLeft className="size-[22px]" />
          </Button>
          <Link
            to={PAGE_PATH.script.edit(id)}
            aria-label="편집"
            className={getButtonStyles('icon')}
          >
            <Pencil className="size-5" />
          </Link>
        </header>
        {script && (
          <>
            {/* 다른 지문으로 옮기면 새로 그려서, 쓰던 메모가 따라가지 않게 한다 */}
            <ScriptContent key={script.id} script={script} />
            {/* PC에서는 오른쪽 칸에 있다 */}
            <div className="mt-6 lg:hidden">
              <FoundExpressionsLink
                script={script}
                className="min-h-14 border-t border-border font-semibold"
              />
              <Link
                to={PAGE_PATH.expression.listOfScript(id)}
                className="flex min-h-14 items-center gap-1 border-t border-border font-semibold"
              >
                이 지문의 표현
                <span className="ml-auto text-sm font-normal text-muted">
                  {script.expressions.length}개
                </span>
                <ChevronRight className="size-4 text-muted" />
              </Link>
            </div>
          </>
        )}
      </main>
      <ExpressionPanel>
        {script && <ScriptExpressionList script={script} />}
      </ExpressionPanel>
    </div>
  );
};
