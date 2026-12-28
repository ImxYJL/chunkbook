import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { MoreButton } from '@/components/common/MoreButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { NoScripts } from '@/components/script/NoScripts';
import { ScriptEmoji } from '@/components/script/ScriptEmoji';
import { PAGE_PATH } from '@/constants/paths';
import { useScripts } from '@/queries/scriptQueries';
import { formatDate } from '@/utils/date';

export const ScriptListPage = () => {
  const query = useScripts();
  const scripts = query.data;

  return (
    <main className="mx-auto max-w-[880px] px-6 pb-6 lg:px-0">
      <PageHeader title="지문">
        <Link
          to={PAGE_PATH.script.new}
          aria-label="새 지문"
          className={getButtonStyles('icon', '-mr-[11px]')}
        >
          <Plus className="size-[22px]" />
        </Link>
      </PageHeader>
      {scripts?.length === 0 && <NoScripts />}
      <ul className="max-lg:divide-y max-lg:divide-border lg:border-t lg:border-border lg:pt-2">
        {scripts?.map(({ id, title, emoji, expressionCount, createdAt }) => (
          <li key={id}>
            <Link
              to={PAGE_PATH.script.detail(id)}
              className="flex min-h-19 items-center gap-3.5 lg:-mx-4 lg:min-h-16 lg:rounded-field lg:px-4 lg:hover:bg-hover"
            >
              <ScriptEmoji emoji={emoji} className="text-[22px]" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 lg:grid lg:grid-cols-[minmax(0,1fr)_100px_80px] lg:items-center">
                <span className="truncate text-[17px] font-semibold">{title}</span>
                <span className="text-sm text-muted">표현 {expressionCount}개</span>
                <time
                  dateTime={createdAt}
                  className="text-right text-sm text-muted max-lg:hidden"
                >
                  {formatDate(createdAt)}
                </time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <MoreButton query={query} />
    </main>
  );
};
