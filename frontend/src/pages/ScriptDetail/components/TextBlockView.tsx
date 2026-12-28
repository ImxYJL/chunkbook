import { cn } from '@/lib/cn';
import type { TextBlock } from '@/utils/markdown';

const MARKERS = [
  'bg-marker-yellow',
  'bg-marker-green',
  'bg-marker-pink',
  'bg-marker-blue',
] as const;

type TextBlockViewProps = {
  block: TextBlock;
  className?: string;
};

/** 문단 하나. 볼드와 형광펜을 입혀서 보여 준다. */
export const TextBlockView = ({ block, className }: TextBlockViewProps) => {
  const Tag = block.isHeading ? 'h2' : 'p';

  return (
    <Tag
      className={cn(
        'text-[17px] leading-[1.95] whitespace-pre-line lg:text-lg lg:leading-loose',
        block.isHeading && 'font-bold',
        className,
      )}
    >
      {block.segments.map(({ text, isBold, highlightIndex }, index) => (
        <span
          key={index}
          className={cn(
            isBold && 'font-extrabold',
            highlightIndex !== null && [
              'py-1',
              MARKERS[highlightIndex % MARKERS.length],
            ],
          )}
        >
          {text}
        </span>
      ))}
    </Tag>
  );
};
