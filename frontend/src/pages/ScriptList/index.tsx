import { Plus } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { getButtonStyles } from '@/components/common/buttonStyles';
import { MoreButton } from '@/components/common/MoreButton';
import { PageHeader } from '@/components/layout/PageHeader';
import { NoScripts } from '@/components/script/NoScripts';
import { PAGE_PATH } from '@/constants/paths';
import { useScripts } from '@/queries/scriptQueries';
import { useTags } from '@/queries/tagQueries';
import { ScriptRow } from './components/ScriptRow';
import { TagFilter } from './components/TagFilter';

/** 골라 보던 태그를 마지막 지문에서도 뗐을 때. 태그가 하나도 안 남으면 '전체' 버튼도 없어서 돌아갈 길을 준다. */
const NoTaggedScripts = () => (
  <div className="flex flex-col items-center pt-20">
    <p className="text-muted">이 태그가 붙은 지문이 없어요.</p>
    <Link
      to={PAGE_PATH.script.list}
      replace
      className={getButtonStyles('text', 'flex items-center px-6')}
    >
      전체 지문 보기
    </Link>
  </div>
);

export const ScriptListPage = () => {
  const [searchParams] = useSearchParams();
  const tagId = Number(searchParams.get('tagId')) || undefined;

  const { data: tags } = useTags();
  const query = useScripts({ tagId });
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
      {/* 따로 그리면 태그가 늦게 올 때 목록이 아래로 밀린다 */}
      {tags && scripts && (
        <>
          {tags.length > 0 && <TagFilter tags={tags} tagId={tagId} />}
          {scripts.length === 0 && (tagId ? <NoTaggedScripts /> : <NoScripts />)}
          <ul className="empty:hidden max-lg:divide-y max-lg:divide-border lg:border-t lg:border-border lg:pt-2">
            {scripts.map((script) => (
              <ScriptRow key={script.id} script={script} />
            ))}
          </ul>
          <MoreButton query={query} />
        </>
      )}
    </main>
  );
};
