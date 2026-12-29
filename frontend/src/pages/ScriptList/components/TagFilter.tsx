import { Link } from 'react-router';
import { PAGE_PATH } from '@/constants/paths';
import type { Tag } from '@/types/tag';

/** 모바일에서는 한 줄을 옆으로 민다. 고른 태그가 화면 밖에 있으면 보이는 곳으로 민다. */
const scrollToCenter = (link: HTMLAnchorElement | null) => {
  const row = link?.parentElement;
  if (!row) return;

  row.scrollLeft = link.offsetLeft - (row.clientWidth - link.clientWidth) / 2;
};

type TagFilterProps = {
  tags: Tag[];
  /** 고른 태그. 없으면 전체. */
  tagId: number | undefined;
};

export const TagFilter = ({ tags, tagId }: TagFilterProps) => (
  <nav
    aria-label="태그"
    className="relative -mx-6 flex gap-x-4.5 scroll-smooth px-6 pb-3.5 text-[15px] max-lg:overflow-x-auto lg:mx-0 lg:flex-wrap lg:gap-x-5.5 lg:px-0"
  >
    {[{ id: undefined, name: '전체' }, ...tags].map(({ id, name }) => (
      <Link
        key={id ?? 'all'}
        ref={id === tagId ? scrollToCenter : undefined}
        to={id ? PAGE_PATH.script.listOfTag(id) : PAGE_PATH.script.list}
        replace
        aria-current={id === tagId || undefined}
        className="flex min-h-11 items-center whitespace-nowrap text-muted aria-[current=true]:font-semibold aria-[current=true]:text-foreground"
      >
        {name}
      </Link>
    ))}
  </nav>
);
