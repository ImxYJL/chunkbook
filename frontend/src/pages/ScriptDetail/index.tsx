import { ChevronLeft, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Button } from '@/components/common/Button';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { PAGE_PATH } from '@/constants/paths';
import { useGoBack } from '@/hooks/useGoBack';
import { useScript } from '@/queries/scriptQueries';
import { ScriptContent } from './components/ScriptContent';

export const ScriptDetailPage = () => {
  const id = Number(useParams().id);
  const { data: script } = useScript(id);
  const goBack = useGoBack(PAGE_PATH.script.list);

  return (
    <main className="mx-auto max-w-[688px] px-6 pb-16 lg:pt-7">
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
      {script && <ScriptContent script={script} />}
    </main>
  );
};
