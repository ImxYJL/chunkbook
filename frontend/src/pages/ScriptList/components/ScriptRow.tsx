import { Link } from 'react-router';
import { ScriptEmoji } from '@/components/script/ScriptEmoji';
import { PAGE_PATH } from '@/constants/paths';
import type { ScriptItem } from '@/types/script';
import { formatDate } from '@/utils/date';

type ScriptRowProps = {
  script: ScriptItem;
};

/** 지문 한 줄. 모바일에서는 제목 아래에 태그와 표현 개수를, PC에서는 칸을 나눠 날짜까지 보여 준다. */
export const ScriptRow = ({
  script: { id, title, emoji, tagNames, expressionCount, createdAt },
}: ScriptRowProps) => (
  <li>
    <Link
      to={PAGE_PATH.script.detail(id)}
      className="flex min-h-19 items-center gap-3.5 lg:-mx-4 lg:min-h-16 lg:rounded-field lg:px-4 lg:hover:bg-hover"
    >
      <ScriptEmoji emoji={emoji} className="text-[22px]" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 lg:grid lg:grid-cols-[minmax(0,1fr)_120px_84px_80px] lg:items-center lg:gap-x-4">
        <span className="truncate text-[17px] font-semibold">{title}</span>
        <span className="flex text-sm text-muted lg:contents">
          <span className="truncate">{tagNames.join(', ')}</span>
          <span className="shrink-0">
            {tagNames.length > 0 && <span className="lg:hidden">,&nbsp;</span>}
            표현 {expressionCount}개
          </span>
        </span>
        <time
          dateTime={createdAt}
          className="text-right text-sm text-muted max-lg:hidden"
        >
          {formatDate(createdAt)}
        </time>
      </span>
    </Link>
  </li>
);
