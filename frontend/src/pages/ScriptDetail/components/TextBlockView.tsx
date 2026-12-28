import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import type { MarkedBlock } from '@/utils/markExpressions';
import { ExpressionMark } from './ExpressionMark';

const MARKERS = [
  'bg-marker-yellow',
  'bg-marker-green',
  'bg-marker-pink',
  'bg-marker-blue',
] as const;

type TextBlockViewProps = HTMLAttributes<HTMLElement> & {
  block: MarkedBlock;
};

/** 문단 하나. 볼드와 형광펜을 입히고, 저장한 표현은 누를 수 있게 보여 준다. */
export const TextBlockView = ({
  block,
  className,
  ...props
}: TextBlockViewProps) => {
  const Tag = block.isHeading ? 'h2' : 'p';

  return (
    <Tag
      className={cn(
        'text-[17px] leading-[1.95] whitespace-pre-line lg:text-lg lg:leading-loose',
        block.isHeading && 'font-bold',
        className,
      )}
      {...props}
    >
      {block.segments.map(
        ({ text, isBold, highlightIndex, expressionId }, index) => {
          const styles = cn(
            isBold && 'font-extrabold',
            highlightIndex !== null && [
              'py-1',
              MARKERS[highlightIndex % MARKERS.length],
            ],
          );

          if (expressionId === null) {
            return (
              <span key={index} className={styles}>
                {text}
              </span>
            );
          }
          return (
            <ExpressionMark key={index} id={expressionId} className={styles}>
              {text}
            </ExpressionMark>
          );
        },
      )}
    </Tag>
  );
};
