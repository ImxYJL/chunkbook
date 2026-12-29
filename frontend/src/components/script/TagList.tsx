import { Chip } from '@/components/common/Chip';
import { cn } from '@/lib/cn';
import type { Tag } from '@/types/tag';

/** 파랑은 표현의 종류에 쓰고 있어서 뺐다. */
const TAG_COLORS = [
  'bg-tag-pink text-tag-pink-foreground',
  'bg-tag-green text-tag-green-foreground',
  'bg-tag-yellow text-tag-yellow-foreground',
  'bg-tag-purple text-tag-purple-foreground',
  'bg-tag-orange text-tag-orange-foreground',
];

type TagListProps = {
  tags: Tag[];
  className?: string;
};

/** 지문의 태그. 색은 id로 정해서, 어느 화면에서나 같고 이름을 고쳐도 그대로다. */
export const TagList = ({ tags, className }: TagListProps) => (
  <ul aria-label="태그" className={cn('flex flex-wrap gap-1.5', className)}>
    {tags.map(({ id, name }) => (
      <li key={id} className="max-w-full">
        <Chip className={TAG_COLORS[id % TAG_COLORS.length]}>{name}</Chip>
      </li>
    ))}
  </ul>
);
