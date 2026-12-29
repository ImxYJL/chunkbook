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
      data-bullet={block.bullet}
      className={cn(
        'text-[17px] leading-[1.95] whitespace-pre-line lg:text-lg lg:leading-loose',
        block.isHeading && 'font-bold',
        // 점이나 번호를 글과 따로 그려야 고른 글자에 섞이지 않는다
        block.bullet &&
          'relative pl-6.5 before:absolute before:left-0 before:content-[attr(data-bullet)]',
        className,
      )}
      {...props}
    >
      {block.segments.map(
        ({ text, isBold, highlightIndex, expressionId, sentenceId }, index) => {
          // 문장째 저장한 표현에도 형광펜을 칠한다. 본문에 이미 칠해져 있으면 그 색을 지킨다.
          const markerIndex = highlightIndex ?? sentenceId;
          const styles = cn(
            isBold && 'font-extrabold',
            markerIndex !== null && ['py-1', MARKERS[markerIndex % MARKERS.length]],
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
