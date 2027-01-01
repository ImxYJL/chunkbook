import { useTags } from '@/queries/tagQueries';
import { hasTagName, toggleTagName } from '@/utils/tagNames';

type TagPickerProps = {
  /** 태그 칸에 적힌 글. 이름을 쉼표로 나눠 적는다. */
  value: string;
  onChange: (value: string) => void;
};

/** 이미 쓴 태그. 누르면 태그 칸에 들어가고, 다시 누르면 빠진다. 모바일에서는 한 줄을 옆으로 민다. */
export const TagPicker = ({ value, onChange }: TagPickerProps) => {
  const { data: tags = [] } = useTags();

  return (
    <ul
      aria-label="이미 쓴 태그"
      className="col-span-full -mx-6 -mt-2.5 flex gap-1 px-6 empty:hidden max-lg:overflow-x-auto lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0"
    >
      {tags.map(({ id, name }) => (
        <li key={id}>
          <button
            type="button"
            tabIndex={-1} // 탭 키로는 들르지 않고 바로 본문으로 간다. 키보드로는 태그 칸에 직접 쓰면 된다.
            aria-pressed={hasTagName(value, name)}
            onClick={() => onChange(toggleTagName(value, name))}
            className="group flex min-h-11 min-w-11 items-center"
          >
            <span className="flex h-9 flex-1 items-center justify-center rounded-field px-3 text-[15px] whitespace-nowrap text-muted group-aria-pressed:bg-pressed group-aria-pressed:font-semibold group-aria-pressed:text-foreground">
              {name}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};
